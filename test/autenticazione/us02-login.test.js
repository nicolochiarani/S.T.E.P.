import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { School } from "../../src/models/school.js";
import { Company } from "../../src/models/company.js";
import { Student } from "../../src/models/student.js";
import { hashPassword } from "../../src/utils/crypto.js";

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

describe("US-02 – Login & Authentication API Integration Tests", () => {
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

  const studentData = {
    email: "mario.rossi@itismarconi.edu",
    name: "Mario",
    surname: "Rossi",
    birthDate: new Date("2002-05-14"),
    degreeCourse: "Informatica",
    targetLevel: "diploma",
    role: "student",
  };

  test("POST /api/v1/auth/login succeeds for School (200 + token + user without passwordHash) (AC-US02-01, AC-US02-02)", async () => {
    // Registra preventivamente la scuola
    const passwordHash = await hashPassword(schoolData.password);
    await School.create({ ...schoolData, passwordHash });

    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: schoolData.email, password: schoolData.password });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("message", "Login effettuato con successo");
    expect(res.body).toHaveProperty("token");
    expect(res.body).toHaveProperty("user");
    expect(res.body.user).toHaveProperty("id");
    expect(res.body.user).toHaveProperty("email", schoolData.email);
    expect(res.body.user).toHaveProperty("role", "school");
    expect(res.body.user).not.toHaveProperty("passwordHash");
  });

  test("POST /api/v1/auth/login succeeds for Company (200 + token + user without passwordHash) (AC-US02-01, AC-US02-02)", async () => {
    const passwordHash = await hashPassword(companyData.password);
    await Company.create({ ...companyData, passwordHash });

    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: companyData.email, password: companyData.password });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("message", "Login effettuato con successo");
    expect(res.body).toHaveProperty("token");
    expect(res.body.user).toHaveProperty("email", companyData.email);
    expect(res.body.user).toHaveProperty("role", "company");
    expect(res.body.user).not.toHaveProperty("passwordHash");
  });

  test("POST /api/v1/auth/login returns 400 on missing fields or invalid email format", async () => {
    const resMissing = await request(app).post("/api/v1/auth/login").send({});
    expect(resMissing.status).toBe(400);
    expect(resMissing.body).toHaveProperty("error");

    const resInvalidEmail = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "invalid-email", password: "somepassword" });
    expect(resInvalidEmail.status).toBe(400);
    expect(resInvalidEmail.body).toHaveProperty("error");
  });

  test("POST /api/v1/auth/login returns 401 on wrong password or non-existent account (AC-US02-04)", async () => {
    const passwordHash = await hashPassword(schoolData.password);
    await School.create({ ...schoolData, passwordHash });

    // Errata password
    const resWrongPwd = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: schoolData.email, password: "WrongPassword123!" });
    expect(resWrongPwd.status).toBe(401);
    expect(resWrongPwd.body).toHaveProperty("error");

    // Email inesistente
    const resNotFound = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "nonexistent@school.edu", password: "Password123!" });
    expect(resNotFound.status).toBe(401);
    expect(resNotFound.body).toHaveProperty("error");
  });

  test("POST /api/v1/auth/google-login succeeds for registered Student (200 + token + user) (AC-US02-01, AC-US02-02)", async () => {
    const school = await School.create({
      ...schoolData,
      passwordHash: await hashPassword(schoolData.password),
    });

    await Student.create({
      ...studentData,
      schoolId: school._id,
    });

    const res = await request(app)
      .post("/api/v1/auth/google-login")
      .send({ credential: "mock-google-token:mario.rossi@itismarconi.edu:Mario:Rossi" });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("message", "Login Google effettuato con successo");
    expect(res.body).toHaveProperty("token");
    expect(res.body.user).toHaveProperty("email", studentData.email);
    expect(res.body.user).toHaveProperty("role", "student");
  });

  test("POST /api/v1/auth/google-login returns 400, 401 or 404 on missing, invalid token or unregistered student (AC-US02-04)", async () => {
    // Token mancante
    const resMissing = await request(app).post("/api/v1/auth/google-login").send({});
    expect(resMissing.status).toBe(400);

    // Token non valido
    const resInvalid = await request(app)
      .post("/api/v1/auth/google-login")
      .send({ credential: "mock-google-invalid" });
    expect(resInvalid.status).toBe(401);

    // Studente non registrato nel DB
    const resNotRegistered = await request(app)
      .post("/api/v1/auth/google-login")
      .send({ credential: "mock-google-token:unknown@itismarconi.edu:Unknown:User" });
    expect(resNotRegistered.status).toBe(404);
  });

  test("POST /api/v1/auth/forgot-password validates email and returns neutral 200 response (AC-US02-05)", async () => {
    const school = await School.create({
      ...schoolData,
      passwordHash: await hashPassword(schoolData.password),
    });

    // Email mancante/invalida -> 400
    const resMissing = await request(app).post("/api/v1/auth/forgot-password").send({});
    expect(resMissing.status).toBe(400);

    // Email registrata -> 200 neutro
    const resRegistered = await request(app)
      .post("/api/v1/auth/forgot-password")
      .send({ email: schoolData.email });
    expect(resRegistered.status).toBe(200);
    expect(resRegistered.body).toHaveProperty("message");

    // Email non registrata -> 200 neutro (sicurezza anti-enumerazione)
    const resUnregistered = await request(app)
      .post("/api/v1/auth/forgot-password")
      .send({ email: "ghost@school.edu" });
    expect(resUnregistered.status).toBe(200);
    expect(resUnregistered.body).toHaveProperty("message");
  });

  test("POST /api/v1/auth/reset-password updates password successfully and allows login with new password (AC-US02-05)", async () => {
    const school = await School.create({
      ...schoolData,
      passwordHash: await hashPassword(schoolData.password),
    });

    // Genera token di reset valido via uty
    const { signResetPasswordToken } = await import("../../src/utils/crypto.js");
    const token = signResetPasswordToken({
      id: school._id.toString(),
      email: school.email,
      role: school.role,
    });

    const newPassword = "NuovaPasswordSicura456!";

    // Richiesta di reset password
    const resReset = await request(app)
      .post("/api/v1/auth/reset-password")
      .send({ token, newPassword });

    expect(resReset.status).toBe(200);
    expect(resReset.body).toHaveProperty("message", "Password aggiornata con successo");

    // Verifica che il login fallisca con la vecchia password (401)
    const resLoginOld = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: schoolData.email, password: schoolData.password });
    expect(resLoginOld.status).toBe(401);

    // Verifica che il login riesca con la nuova password (200)
    const resLoginNew = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: schoolData.email, password: newPassword });
    expect(resLoginNew.status).toBe(200);
    expect(resLoginNew.body).toHaveProperty("token");
  });

  test("POST /api/v1/auth/reset-password returns 400 on missing data, weak password or invalid/expired token", async () => {
    const resMissing = await request(app).post("/api/v1/auth/reset-password").send({});
    expect(resMissing.status).toBe(400);

    const resWeak = await request(app)
      .post("/api/v1/auth/reset-password")
      .send({ token: "some.token", newPassword: "short" });
    expect(resWeak.status).toBe(400);

    const resInvalidToken = await request(app)
      .post("/api/v1/auth/reset-password")
      .send({ token: "invalid.jwt.token", newPassword: "NuovaPasswordSicura456!" });
    expect(resInvalidToken.status).toBe(400);
  });
});
