export async function POST(request: Request): Promise<Response> {
  const { email } = await request.json();

  if (email === "test@example.com") {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(new Response(null, { status: 200 }));
      }, 3000);
    });
  }

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(new Response("Internal Server Error", { status: 500 }));
    }, 3000);
  });
}
