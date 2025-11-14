export async function POST(request: Request): Promise<Response> {
  const { fullName, email, password, passwordConfirmation } = await request.json();
  const isValidRegister = fullName && email && password && password === passwordConfirmation;

  if (isValidRegister) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(new Response(null, { status: 201 }));
      }, 3000);
    });
  }

  if (!isValidRegister) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(new Response("Bad Request", { status: 400 }));
      }, 3000);
    });
  }

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(new Response("Internal Server Error", { status: 500 }));
    }, 3000);
  });
}
