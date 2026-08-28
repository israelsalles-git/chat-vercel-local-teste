import { subscribe } from "@/lib/broker";

// Endpoint SSE que substitui a conexão com o Pusher do projeto
// original. O cliente abre `new EventSource("/api/events")` e recebe
// eventos com `data: { json }` no formato:
//
//   event: nova-mensagem
//   data: {...payload}
//
//   event: usuarios-atualizados
//   data: {...payload}
//
// O navegador reconecta sozinho se a conexão cair (comportamento
// padrão do EventSource).

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const enviar = (evento, payload) => {
        try {
          const linhaEvento = `event: ${evento}\n`;
          const linhaDados = `data: ${JSON.stringify(payload)}\n\n`;
          controller.enqueue(encoder.encode(linhaEvento + linhaDados));
        } catch {}
      };

      // Mensagem inicial só pra forçar o handshake dos headers no
      // cliente e manter a conexão viva.
      controller.enqueue(encoder.encode(`: ok\n\n`));

      const unsubscribe = subscribe(({ event, payload }) => {
        enviar(event, payload);
      });

      // Ping periódico (comentário SSE) para impedir que proxies
      // encerrem a conexão por inatividade.
      const intervalo = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(`: ping\n\n`));
        } catch {}
      }, 25000);

      // Quando o cliente cancela, liberamos o listener.
      const fechar = () => {
        clearInterval(intervalo);
        unsubscribe();
        try {
          controller.close();
        } catch {}
      };

      // O cancelamento chega como um sinal de "abort" no controller.
      controller.signal?.addEventListener?.("abort", fechar);
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no"
    }
  });
}
