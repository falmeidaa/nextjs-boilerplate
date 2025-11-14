export async function POST(request: Request): Promise<Response> {
  const { email, password } = await request.json();

  if (email === "test@example.com" && password === "password") {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(
          new Response(
            JSON.stringify({
              email,
              name: "Test User",
              imageUrl: "http://example.com/test-user.jpg",
            }),
            { status: 200 },
          ),
        );
      }, 3000);
    });
  }

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(new Response("Invalid credentials", { status: 401 }));
    }, 3000);
  });
}
