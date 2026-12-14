import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { caminhoSeguro } from "@/lib/caminho-seguro";

export async function atualizarSessao(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([chave, valor]) =>
            response.headers.set(chave, valor),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const logado = Boolean(data?.claims?.sub);
  const { pathname, search } = request.nextUrl;
  const naLogin = pathname === "/login";

  if (!logado && !naLogin) {
    const destino = request.nextUrl.clone();
    destino.pathname = "/login";
    destino.search = "";
    if (pathname !== "/") {
      destino.searchParams.set("next", pathname + search);
    }
    return redirecionar(destino, response);
  }

  if (logado && naLogin) {
    const destino = request.nextUrl.clone();
    destino.pathname = caminhoSeguro(request.nextUrl.searchParams.get("next"));
    destino.search = "";
    return redirecionar(destino, response);
  }

  return response;
}

const CABECALHOS_DE_CACHE = ["cache-control", "expires", "pragma"];

function redirecionar(destino: URL, base: NextResponse) {
  const redirect = NextResponse.redirect(destino);
  base.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  CABECALHOS_DE_CACHE.forEach((chave) => {
    const valor = base.headers.get(chave);
    if (valor) {
      redirect.headers.set(chave, valor);
    }
  });
  return redirect;
}
