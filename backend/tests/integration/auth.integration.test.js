const request = require("supertest");

const API = process.env.TEST_API_URL || "http://localhost:5000/api/v1";

describe("Auth integration tests", () => {
  const unique = Date.now();
  const user = {
    name: `ITestUser${unique}`,
    email: `itest+${unique}@example.com`,
    password: "password123",
  };

  test("Register - success", async () => {
    const res = await request(API).post("/auth/register").send(user);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body.data.user.email).toBe(user.email);
  });

  test("Register - missing body returns 400", async () => {
    const res = await request(API).post("/auth/register").send({});
    expect(res.statusCode).toBe(400);
    // In development the server may return status 'fail' or 'error'
    expect(["error", "fail"]).toContain(res.body.status);
  });

  test("Login - success", async () => {
    const res = await request(API)
      .post("/auth/login")
      .send({ email: user.email, password: user.password });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
  });

  test("Protected route without token returns 401", async () => {
    const res = await request(API).get("/auth/me");
    expect(res.statusCode).toBe(401);
  });
});
