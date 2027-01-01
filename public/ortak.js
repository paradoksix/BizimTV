// Kurulum ve ViTV sayfalarının ortak yardımcıları.

export const $ = (id) => document.getElementById(id);

export const moment = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export function say(id, text, kind = "") {
  $(id).textContent = text;
  $(id).dataset.tur = kind;
}

export async function busy(button, label, work) {
  const before = button.textContent;
  button.disabled = true;
  button.textContent = label;
  try {
    return await work();
  } finally {
    button.textContent = before;
    button.disabled = false;
  }
}

export function confirmed(title, text, action) {
  $("onay-basligi").textContent = title;
  $("onay-metni").textContent = text;
  $("onay-evet").textContent = action;
  $("onay").returnValue = "";
  $("onay").showModal();
  return new Promise((resolve) => {
    $("onay").addEventListener("close", () => resolve($("onay").returnValue === "evet"), { once: true });
  });
}

/**
 * Sunucudan gelen her yanıtı {ok, status, body} biçimine getirir; ağ hatası da bir yanıttır.
 * `expired`: oturum yok ya da doldu. `unready`: sunucunun gizli değerleri eksik.
 */
export const connect = ({ expired, unready }) => async (path, body) => {
  try {
    const reply = await fetch(`/api/${path}`, body === undefined ? {} : {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await reply.json();
    if (reply.status === 401 && path !== "giris") {
      expired(path);
      return { ok: false, status: 401, text: "" };
    }
    if (reply.status === 503) unready();
    return { ok: reply.ok && !data.hata, status: reply.status, data, text: data.metin ?? "Bir şeyler ters gitti, yeniden deneyin.", retry: reply.headers.get("retry-after") };
  } catch {
    return { ok: false, status: 0, text: "Sunucuya ulaşılamadı, yeniden deneyin." };
  }
};

/** Giriş formunu bağlar; girince `done` çalışır. */
export function signIn(call, done) {
  $("giris-formu").addEventListener("submit", async (event) => {
    event.preventDefault();
    const result = await busy(event.submitter, "Giriş yapılıyor…", () => call("giris", { parola: $("parola").value }));
    if (result.ok) {
      $("parola").value = "";
      say("giris-durumu", "");
      return done();
    }
    const minutes = Math.ceil(Number(result.retry) / 60);
    say("giris-durumu", {
      401: "Parola yanlış.",
      429: `Çok fazla yanlış deneme oldu. ${minutes} dakika sonra yeniden deneyin.`,
    }[result.status] ?? result.text, "hata");
  });
}
