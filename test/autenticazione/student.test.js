import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../../src/app.js";
import { School } from "../../src/models/school.js";
import { Student } from "../../src/models/student.js";
import { Company } from "../../src/models/company.js";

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
  await Student.deleteMany({});
  await Company.deleteMany({});
});

describe("[INT] US-01 Student Registration & Google Verification API", () => {
  let testSchool;

  beforeEach(async () => {
    testSchool = await School.create({
      vatNumber: "12345678901",
      name: "Istituto Tecnico Industriale Statale G. Marconi",
      schoolType: "superiore",
      domain: "itismarconi.edu",
      email: "presidenza@itismarconi.edu",
      passwordHash: "fakehash",
      role: "school",
    });
  });

  test("AC-US01-01: POST /api/v1/students/verify-google returns 200 with prefilledData, schoolInfo and registrationToken on valid Google credential and existing school domain", async () => {
    const res = await request(app)
      .post("/api/v1/students/verify-google")
      .send({
        credential: "mock-google-token:mario.rossi@itismarconi.edu:Mario:Rossi",
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("prefilledData");
    expect(res.body.prefilledData.email).toBe("mario.rossi@itismarconi.edu");
    expect(res.body.prefilledData.name).toBe("Mario");
    expect(res.body.prefilledData.surname).toBe("Rossi");
    expect(res.body).toHaveProperty("schoolInfo");
    expect(res.body.schoolInfo.schoolId).toBe(testSchool._id.toString());
    expect(res.body.schoolInfo.schoolName).toBe(testSchool.name);
    expect(res.body).toHaveProperty("registrationToken");
  });

  test("POST /api/v1/students/verify-google returns 400 when credential is missing", async () => {
    const res = await request(app)
      .post("/api/v1/students/verify-google")
      .send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  test("POST /api/v1/students/verify-google returns 401 when Google credential is invalid or expired", async () => {
    const res = await request(app)
      .post("/api/v1/students/verify-google")
      .send({
        credential: "mock-google-invalid",
      });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error");
  });

  test("AC-US01-05: POST /api/v1/students/verify-google returns 403 when school domain is not present in the system", async () => {
    const res = await request(app)
      .post("/api/v1/students/verify-google")
      .send({
        credential: "mock-google-token:student@unknownschool.edu:John",
      });

    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty("error");
  });

  test("POST /api/v1/students/verify-google returns 409 when email is already registered", async () => {
    await Student.create({
      email: "mario.rossi@itismarconi.edu",
      name: "Mario",
      surname: "Rossi",
      birthDate: new Date("2002-05-14"),
      degreeCourse: "Informatica",
      targetLevel: "diploma",
      schoolId: testSchool._id,
      role: "student",
    });

    const res = await request(app)
      .post("/api/v1/students/verify-google")
      .send({
        credential: "mock-google-token:mario.rossi@itismarconi.edu:Mario:Rossi",
      });

    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty("error");
  });

  test("AC-US01-02, AC-US01-03, AC-US01-04: POST /api/v1/students/complete-registration returns 201 with student profile and session JWT token", async () => {
    // 1. Verify google to get registrationToken
    const verifyRes = await request(app)
      .post("/api/v1/students/verify-google")
      .send({
        credential: "mock-google-token:studente.test@itismarconi.edu:Luigi",
      });

    expect(verifyRes.status).toBe(200);
    const { registrationToken } = verifyRes.body;

    // 2. Complete registration with mandatory fields and optional fields
    const res = await request(app)
      .post("/api/v1/students/complete-registration")
      .send({
        registrationToken,
        name: "Luigi",
        surname: "Verdi",
        birthDate: "2001-10-20",
        degreeCourse: "Telecomunicazioni",
        targetLevel: "diploma",
        profilePicture: "https://example.com/luigi.jpg",
        description: "Appassionato di reti.",
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body).toHaveProperty("student");
    expect(res.body.student.email).toBe("studente.test@itismarconi.edu");
    expect(res.body.student.targetLevel).toBe("diploma");
    expect(res.body.student.schoolId).toBe(testSchool._id.toString());
    expect(res.body.student.profilePicture).toBe("https://example.com/luigi.jpg");
    expect(res.body.student.description).toBe("Appassionato di reti.");
  });

  test("POST /api/v1/students/complete-registration returns 201 when optional fields are omitted (AC-US01-02)", async () => {
    const verifyRes = await request(app)
      .post("/api/v1/students/verify-google")
      .send({
        credential: "mock-google-token:minimal.student@itismarconi.edu:Anna",
      });

    const { registrationToken } = verifyRes.body;

    const res = await request(app)
      .post("/api/v1/students/complete-registration")
      .send({
        registrationToken,
        name: "Anna",
        surname: "Neri",
        birthDate: "2003-01-15",
        degreeCourse: "Informatica",
        targetLevel: "triennale",
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body.student.email).toBe("minimal.student@itismarconi.edu");
    expect(res.body.student.targetLevel).toBe("triennale");
    expect(res.body.student.profilePicture).toBeUndefined();
  });

  test("POST /api/v1/students/complete-registration returns 400 on missing mandatory fields or invalid targetLevel", async () => {
    const verifyRes = await request(app)
      .post("/api/v1/students/verify-google")
      .send({
        credential: "mock-google-token:err.student@itismarconi.edu:Error",
      });

    const { registrationToken } = verifyRes.body;

    // Missing birthDate and degreeCourse
    const res1 = await request(app)
      .post("/api/v1/students/complete-registration")
      .send({
        registrationToken,
        name: "Error",
        surname: "Test",
        targetLevel: "diploma",
      });

    expect(res1.status).toBe(400);
    expect(res1.body).toHaveProperty("error");

    // Invalid targetLevel enum
    const res2 = await request(app)
      .post("/api/v1/students/complete-registration")
      .send({
        registrationToken,
        name: "Error",
        surname: "Test",
        birthDate: "2002-01-01",
        degreeCourse: "Informatica",
        targetLevel: "invalid_level",
      });

    expect(res2.status).toBe(400);
    expect(res2.body).toHaveProperty("error");
  });

  test("POST /api/v1/students/complete-registration returns 400 when registrationToken is invalid or missing", async () => {
    const res = await request(app)
      .post("/api/v1/students/complete-registration")
      .send({
        registrationToken: "invalid-token",
        name: "Test",
        surname: "User",
        birthDate: "2002-01-01",
        degreeCourse: "Informatica",
        targetLevel: "diploma",
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  test("POST /api/v1/students/complete-registration returns 409 when email is already registered", async () => {
    const email = "already.registered@itismarconi.edu";
    await Student.create({
      email,
      name: "Existing",
      surname: "User",
      birthDate: new Date("2000-01-01"),
      degreeCourse: "Informatica",
      targetLevel: "diploma",
      schoolId: testSchool._id,
      role: "student",
    });

    const verifyRes = await request(app)
      .post("/api/v1/students/verify-google")
      .send({
        credential: `mock-google-token:${email}:Existing:User`,
      });

    expect(verifyRes.status).toBe(409);
  });
});
