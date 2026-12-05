import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { Student } from "../../src/models/student.js";
import { Company } from "../../src/models/company.js";
import { School } from "../../src/models/school.js";
import { hashPassword, signToken, signResetPasswordToken } from "../../src/utils/crypto.js";
import { authenticateToken } from "../../src/middleware/auth.js";

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await School.deleteMany({});
  await Company.deleteMany({});
  await Student.deleteMany({});
});

describe("US-05 – AuthMiddleware Unit Tests [UNIT]", () => {
  test("authenticateToken returns 401 when Authorization header is missing or malformed", () => {
    const reqMock = { headers: {} };
    let statusCalledWith = null;
    const resMock = {
      status: (code) => {
        statusCalledWith = code;
        return {
          json: (data) => {
            resMock.body = data;
          },
        };
      },
    };
    let nextCalled = false;
    const nextMock = () => { nextCalled = true; };

    // 1. Header assente
    authenticateToken(reqMock, resMock, nextMock);
    expect(statusCalledWith).toBe(401);
    expect(nextCalled).toBe(false);

    // 2. Header senza Bearer prefix
    reqMock.headers["authorization"] = "InvalidTokenFormat";
    authenticateToken(reqMock, resMock, nextMock);
    expect(statusCalledWith).toBe(401);
    expect(nextCalled).toBe(false);
  });

  test("authenticateToken returns 401 when token is expired, invalid or a password-reset token", () => {
    const resetToken = signResetPasswordToken({ id: "123", email: "test@test.it", role: "company" });
    const reqMock = { headers: { authorization: `Bearer ${resetToken}` } };
    let statusCalledWith = null;
    const resMock = {
      status: (code) => {
        statusCalledWith = code;
        return {
          json: (data) => {
            resMock.body = data;
          },
        };
      },
    };
    let nextCalled = false;
    const nextMock = () => { nextCalled = true; };

    authenticateToken(reqMock, resMock, nextMock);
    expect(statusCalledWith).toBe(401);
    expect(nextCalled).toBe(false);
  });

  test("authenticateToken populates req.user and calls next() when token is valid", () => {
    const validToken = signToken({ id: "60c72b2f9b1d8b2d88f34e5a", email: "user@test.it", role: "student" });
    const reqMock = { headers: { authorization: `Bearer ${validToken}` } };
    const resMock = {
      status: (code) => ({
        json: (data) => {},
      }),
    };
    let nextCalled = false;
    const nextMock = () => { nextCalled = true; };

    authenticateToken(reqMock, resMock, nextMock);
    expect(nextCalled).toBe(true);
    expect(reqMock).toHaveProperty("user");
    expect(reqMock.user).toHaveProperty("id", "60c72b2f9b1d8b2d88f34e5a");
    expect(reqMock.user).toHaveProperty("role", "student");
  });
});

describe("US-05 – User Profile & Personal Area API Integration Tests [INT]", () => {
  const schoolData = {
    vatNumber: "12345678901",
    name: "ITIS Marconi",
    schoolType: "superiore",
    domain: "itismarconi.edu",
    email: "presidenza@itismarconi.edu",
    password: "PasswordScuola123!",
  };

  const companyData = {
    vatNumber: "98765432109",
    name: "Tech Solutions S.r.l.",
    email: "info@techsolutions.it",
    password: "PasswordAzienda123!",
  };

  test("GET /api/v1/users/me returns 200 with complete profile (without passwordHash) for student, company and school", async () => {
    // 1. Scuola
    const schoolPwdHash = await hashPassword(schoolData.password);
    const school = await School.create({ ...schoolData, passwordHash: schoolPwdHash });
    const schoolToken = signToken({ id: school._id.toString(), email: school.email, role: "school" });

    const resSchool = await request(app)
      .get("/api/v1/users/me")
      .set("Authorization", `Bearer ${schoolToken}`);

    expect(resSchool.status).toBe(200);
    expect(resSchool.body).toHaveProperty("user");
    expect(resSchool.body.user).toHaveProperty("email", schoolData.email);
    expect(resSchool.body.user).toHaveProperty("role", "school");
    expect(resSchool.body.user).not.toHaveProperty("passwordHash");

    // 2. Azienda
    const companyPwdHash = await hashPassword(companyData.password);
    const company = await Company.create({ ...companyData, passwordHash: companyPwdHash });
    const companyToken = signToken({ id: company._id.toString(), email: company.email, role: "company" });

    const resCompany = await request(app)
      .get("/api/v1/users/me")
      .set("Authorization", `Bearer ${companyToken}`);

    expect(resCompany.status).toBe(200);
    expect(resCompany.body.user).toHaveProperty("email", companyData.email);
    expect(resCompany.body.user).toHaveProperty("role", "company");
    expect(resCompany.body.user).not.toHaveProperty("passwordHash");

    // 3. Studente
    const student = await Student.create({
      email: "mario.rossi@itismarconi.edu",
      name: "Mario",
      surname: "Rossi",
      birthDate: new Date("2002-05-14"),
      degreeCourse: "Informatica",
      targetLevel: "diploma",
      schoolId: school._id,
      role: "student",
    });
    const studentToken = signToken({ id: student._id.toString(), email: student.email, role: "student" });

    const resStudent = await request(app)
      .get("/api/v1/users/me")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(resStudent.status).toBe(200);
    expect(resStudent.body.user).toHaveProperty("email", student.email);
    expect(resStudent.body.user).toHaveProperty("role", "student");
  });

  test("GET /api/v1/users/me returns 401 without token and 404 if user no longer exists in DB", async () => {
    const resNoToken = await request(app).get("/api/v1/users/me");
    expect(resNoToken.status).toBe(401);

    const fakeIdToken = signToken({ id: new mongoose.Types.ObjectId().toString(), email: "fake@test.it", role: "company" });
    const resNotFound = await request(app)
      .get("/api/v1/users/me")
      .set("Authorization", `Bearer ${fakeIdToken}`);
    expect(resNotFound.status).toBe(404);
  });

  test("PATCH /api/v1/users/me updates optional fields (profilePicture, description) for all roles (AC-US05-01)", async () => {
    const company = await Company.create({
      ...companyData,
      passwordHash: await hashPassword(companyData.password),
    });
    const token = signToken({ id: company._id.toString(), email: company.email, role: "company" });

    const res = await request(app)
      .patch("/api/v1/users/me")
      .set("Authorization", `Bearer ${token}`)
      .send({
        profilePicture: "https://example.com/logo.jpg",
        description: "Nuova descrizione aziendale aggiornata.",
      });

    expect(res.status).toBe(200);
    expect(res.body.user).toHaveProperty("profilePicture", "https://example.com/logo.jpg");
    expect(res.body.user).toHaveProperty("description", "Nuova descrizione aziendale aggiornata.");
    expect(res.body.user).not.toHaveProperty("passwordHash");

    // Verifica persistenza DB
    const dbCompany = await Company.findById(company._id);
    expect(dbCompany.description).toBe("Nuova descrizione aziendale aggiornata.");
  });

  test("PATCH /api/v1/users/me updates email and password for Company/School and allows login with new credentials (AC-US05-01)", async () => {
    const company = await Company.create({
      ...companyData,
      passwordHash: await hashPassword(companyData.password),
    });
    const token = signToken({ id: company._id.toString(), email: company.email, role: "company" });

    const res = await request(app)
      .patch("/api/v1/users/me")
      .set("Authorization", `Bearer ${token}`)
      .send({
        email: "nuova.email@techsolutions.it",
        password: "NuovaPasswordAzienda123!",
      });

    expect(res.status).toBe(200);
    expect(res.body.user).toHaveProperty("email", "nuova.email@techsolutions.it");

    // Verifica login con le nuove credenziali
    const loginRes = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "nuova.email@techsolutions.it", password: "NuovaPasswordAzienda123!" });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body).toHaveProperty("token");
  });

  test("PATCH /api/v1/users/me rejects modification of protected/immutable fields with 400 (AC-US05-02)", async () => {
    const company = await Company.create({
      ...companyData,
      passwordHash: await hashPassword(companyData.password),
    });
    const token = signToken({ id: company._id.toString(), email: company.email, role: "company" });

    // Tentativo di modificare vatNumber (protetto)
    const res = await request(app)
      .patch("/api/v1/users/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ vatNumber: "00000000000" });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  test("PATCH /api/v1/users/me rejects email change if already associated to another account with 409 (AC-US05-02)", async () => {
    await Company.create({
      ...companyData,
      email: "esistente@tech.it",
      passwordHash: await hashPassword("Pwd123!"),
    });

    const company2 = await Company.create({
      vatNumber: "11122233344",
      name: "Another Company",
      email: "altro@tech.it",
      passwordHash: await hashPassword("Pwd123!"),
    });
    const token = signToken({ id: company2._id.toString(), email: company2.email, role: "company" });

    const res = await request(app)
      .patch("/api/v1/users/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ email: "esistente@tech.it" });

    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty("error");
  });

  test("DELETE /api/v1/users/me permanently deletes account from DB and returns 200 (AC-US05-03)", async () => {
    const company = await Company.create({
      ...companyData,
      passwordHash: await hashPassword(companyData.password),
    });
    const token = signToken({ id: company._id.toString(), email: company.email, role: "company" });

    const res = await request(app)
      .delete("/api/v1/users/me")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("message");

    // Verifica rimozione dal database
    const dbCompany = await Company.findById(company._id);
    expect(dbCompany).toBeNull();

    // Successiva GET con lo stesso token restituisce 404
    const getRes = await request(app)
      .get("/api/v1/users/me")
      .set("Authorization", `Bearer ${token}`);
    expect(getRes.status).toBe(404);
  });
});
