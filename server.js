require("dotenv").config();
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const express = require("express"), multer = require("multer");

const PORT = process.env.PORT || 3000, ADMIN = process.env.ADMIN_PASSWORD;
if (!ADMIN || ADMIN.length < 8) { console.error("Defina ADMIN_PASSWORD (mínimo 8 caracteres) no arquivo .env"); process.exit(1); }
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const DATA = path.join(__dirname, "data"), UP = path.join(__dirname, "uploads"), DBF = path.join(DATA, "db.json");
fs.mkdirSync(DATA, { recursive: true }); fs.mkdirSync(UP, { recursive: true });

// ---------- "banco" em arquivo JSON ----------
let db;
function save() { const t = DBF + ".tmp"; fs.writeFileSync(t, JSON.stringify(db, null, 2)); fs.renameSync(t, DBF); }
if (fs.existsSync(DBF)) db = JSON.parse(fs.readFileSync(DBF, "utf8"));
else { db = { config: { loja: "Doce Encanto", whatsapp: (process.env.WHATSAPP || "5581999999999").replace(/\D/g, "") }, produtos: require("./seed.json"), pedidos: [], proximo: 1 }; save(); }

// ---------- utilitários ----------
const CATS = ["bolo", "kit", "salgado", "doce"], UNIT = c => c === "salgado" || c === "doce";
const str = (v, max) => typeof v === "string" ? v.trim().slice(0, max) : "";
const money = n => "R$ " + (n / 100).toFixed(2).replace(".", ",");
const kgTxt = v => String(v).replace(".", ",") + " kg";
const hits = new Map(); setInterval(() => hits.clear(), 3600e3).unref();
function limit(key, max, ms) { const n = Date.now(), a = (hits.get(key) || []).filter(t => n - t < ms); if (a.length >= max) return false; a.push(n); hits.set(key, a); return true; }
const horaValida = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const horarioProduto = p => ({ inicio: horaValida(p.horaInicio) ? p.horaInicio : "08:00", fim: horaValida(p.horaFim) ? p.horaFim : "20:00" });

// ---------- autenticação do painel ----------
const sign = s => crypto.createHmac("sha256", SECRET).update(s).digest("hex");
const token = () => { const e = Date.now() + 12 * 3600e3; return e + "." + sign(String(e)); };
function valid(t) { if (!t) return false; const [p, s] = t.split("."); if (!p || !s || +p < Date.now()) return false; const a = Buffer.from(sign(p)), b = Buffer.from(s); return a.length === b.length && crypto.timingSafeEqual(a, b); }
const getCookie = q => ((q.headers.cookie || "").split(/;\s*/).find(c => c.startsWith("adm=")) || "").slice(4);
const auth = (q, r, n) => valid(getCookie(q)) ? n() : r.status(401).json({ erro: "Faça login" });
const h256 = s => crypto.createHash("sha256").update(s).digest();
const same = (a, b) => crypto.timingSafeEqual(h256(a), h256(b));
const cookieOpts = "; HttpOnly; SameSite=Strict; Path=/" + (process.env.NODE_ENV === "production" ? "; Secure" : "");

const app = express();
app.disable("x-powered-by"); app.set("trust proxy", 1);
app.use((q, r, n) => { r.set("X-Content-Type-Options", "nosniff"); n(); });
app.use(express.json({ limit: "50kb" }));
app.use("/uploads", express.static(UP, { maxAge: "7d" }));
app.use(express.static(path.join(__dirname, "public")));
app.get("/admin", (q, r) => r.sendFile(path.join(__dirname, "public", "admin.html")));

// ---------- API pública ----------
app.get("/api/produtos", (q, r) => r.json({ loja: db.config.loja, produtos: db.produtos.filter(p => p.ativo !== false) }));

// O servidor recalcula tudo com os preços cadastrados: o cliente não consegue alterar valores.
app.post("/api/pedidos", (req, res) => {
  if (!limit("p" + req.ip, 15, 3600e3)) return res.status(429).json({ erro: "Muitos pedidos seguidos. Tente mais tarde." });
  const b = req.body || {}, itens = Array.isArray(b.itens) ? b.itens.slice(0, 40) : [];
  if (!itens.length) return res.status(400).json({ erro: "Carrinho vazio" });
  const nome = str(b.nome, 80), data = str(b.data, 10), hora = str(b.hora, 5);
  if (nome.length < 2) return res.status(400).json({ erro: "Informe seu nome" });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || isNaN(new Date(data + "T00:00:00Z"))) return res.status(400).json({ erro: "Escolha a data desejada" });
  if (data < new Date().toLocaleDateString("en-CA", { timeZone: "America/Recife" })) return res.status(400).json({ erro: "A data não pode ser no passado" });
  if (!horaValida(hora)) return res.status(400).json({ erro: "Escolha o horário desejado" });
  const lin = []; let total = 0;
  for (const i of itens) {
    const p = db.produtos.find(x => x.id === i.id && x.ativo !== false);
    if (!p) return res.status(400).json({ erro: "Um item não está mais disponível" });
    const h = horarioProduto(p);
    if (hora < h.inicio || hora > h.fim) return res.status(400).json({ erro: h.inicio === h.fim ? p.nome + " atende somente às " + h.inicio : p.nome + " atende entre " + h.inicio + " e " + h.fim });
    const qtd = Number(i.qtd), max = UNIT(p.cat) ? 2000 : 20;
    if (!Number.isInteger(qtd) || qtd < 1 || qtd > max) return res.status(400).json({ erro: "Quantidade inválida" });
    let kg = null, pu = Math.round(p.preco * 100);
    if (p.cat === "bolo") {
      kg = Number(i.kg);
      if (!(kg >= 0.5 && kg <= 10 && kg * 2 === Math.floor(kg * 2))) return res.status(400).json({ erro: "Peso inválido" });
      pu = Math.round(pu * kg);
    }
    lin.push({ id: p.id, nome: p.nome, cat: p.cat, kg, qtd, pu, sub: pu * qtd }); total += pu * qtd;
  }
  const ped = { numero: db.proximo++, criadoEm: new Date().toISOString(), nome, data, hora, itens: lin, total, status: "novo" };
  db.pedidos.push(ped); save();
  const L = ["Olá! Gostaria de reservar (pedido #" + ped.numero + "):", ""];
  for (const l of lin) L.push("• " + l.qtd + (UNIT(l.cat) ? " un " : "x ") + l.nome + (l.kg ? " (" + kgTxt(l.kg) + ")" : "") + " – " + money(l.sub));
  L.push("", "Total: " + money(total));
  L.push("Nome: " + nome, "Data desejada: " + data.split("-").reverse().join("/"), "Horário: " + hora);
  res.json({ numero: ped.numero, total, url: "https://wa.me/" + db.config.whatsapp + "?text=" + encodeURIComponent(L.join("\n")) });
});

// ---------- painel da dona ----------
app.post("/api/admin/login", (q, r) => {
  if (!limit("l" + q.ip, 5, 15 * 60e3)) return r.status(429).json({ erro: "Muitas tentativas. Aguarde 15 minutos." });
  if (!same(String(q.body && q.body.senha || ""), ADMIN)) return r.status(401).json({ erro: "Senha incorreta" });
  r.set("Set-Cookie", "adm=" + token() + cookieOpts + "; Max-Age=43200"); r.json({ ok: true });
});
app.post("/api/admin/logout", (q, r) => { r.set("Set-Cookie", "adm=" + cookieOpts + "; Max-Age=0"); r.json({ ok: true }); });
app.use("/api/admin", auth);
app.get("/api/admin/sessao", (q, r) => r.json({ ok: true }));

function limpa(b, old = {}) {
  const cat = CATS.includes(b.cat) ? b.cat : old.cat, preco = Number(b.preco), nome = str(b.nome, 80);
  if (!cat || !nome || !(preco > 0 && preco < 100000)) return null;
  const p = { ...old, cat, nome, sabor: str(b.sabor, 80), desc: str(b.desc, 300), preco: Math.round(preco * 100) / 100, ativo: b.ativo !== false };
  p.horaInicio = horaValida(str(b.horaInicio, 5)) ? str(b.horaInicio, 5) : "08:00";
  p.horaFim = horaValida(str(b.horaFim, 5)) ? str(b.horaFim, 5) : "20:00";
  if (p.horaInicio > p.horaFim) return null;
  p.inclui = cat === "kit" && Array.isArray(b.inclui) ? b.inclui.map(s => str(s, 80)).filter(Boolean).slice(0, 12) : undefined;
  const im = str(b.imagem, 120); p.imagem = /^\/uploads\/[a-f0-9]{16}\.(jpg|png|webp)$/.test(im) ? im : "";
  return p;
}
app.get("/api/admin/produtos", (q, r) => r.json(db.produtos));
app.post("/api/admin/produtos", (q, r) => {
  const p = limpa(q.body || {}); if (!p) return r.status(400).json({ erro: "Confira nome, categoria e preço" });
  p.id = p.cat[0] + crypto.randomBytes(4).toString("hex"); db.produtos.push(p); save(); r.json(p);
});
app.put("/api/admin/produtos/:id", (q, r) => {
  const i = db.produtos.findIndex(x => x.id === q.params.id); if (i < 0) return r.status(404).json({ erro: "Não encontrado" });
  const p = limpa(q.body || {}, db.produtos[i]); if (!p) return r.status(400).json({ erro: "Confira nome, categoria e preço" });
  db.produtos[i] = p; save(); r.json(p);
});
app.delete("/api/admin/produtos/:id", (q, r) => { db.produtos = db.produtos.filter(x => x.id !== q.params.id); save(); r.json({ ok: true }); });

const up = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024, files: 1 } });
app.post("/api/admin/upload", up.single("imagem"), (q, r) => {
  const h = q.file && q.file.buffer; if (!h) return r.status(400).json({ erro: "Envie uma imagem" });
  let ext = null;   // confere o conteúdo real do arquivo, não só a extensão
  if (h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff) ext = "jpg";
  else if (h.slice(0, 4).toString("hex") === "89504e47") ext = "png";
  else if (h.slice(0, 4).toString() === "RIFF" && h.slice(8, 12).toString() === "WEBP") ext = "webp";
  if (!ext) return r.status(400).json({ erro: "Use JPG, PNG ou WEBP" });
  const n = crypto.randomBytes(8).toString("hex") + "." + ext; fs.writeFileSync(path.join(UP, n), h); r.json({ imagem: "/uploads/" + n });
});

app.get("/api/admin/pedidos", (q, r) => r.json(db.pedidos.slice().reverse()));
app.patch("/api/admin/pedidos/:n", (q, r) => {
  const p = db.pedidos.find(x => String(x.numero) === q.params.n), s = q.body && q.body.status;
  if (!p || !["novo", "confirmado", "entregue", "cancelado"].includes(s)) return r.status(400).json({ erro: "Inválido" });
  p.status = s; save(); r.json(p);
});
app.get("/api/admin/config", (q, r) => r.json(db.config));
app.put("/api/admin/config", (q, r) => {
  const w = String(q.body && q.body.whatsapp || "").replace(/\D/g, "");
  if (w.length < 12 || w.length > 14) return r.status(400).json({ erro: "WhatsApp inválido. Use 55 + DDD + número" });
  db.config.whatsapp = w; db.config.loja = str(q.body.loja, 60) || db.config.loja; save(); r.json(db.config);
});

app.use((e, q, r, n) => r.status(400).json({ erro: e.code === "LIMIT_FILE_SIZE" ? "Imagem maior que 3 MB" : "Requisição inválida" }));
app.listen(PORT, () => console.log("Doce Encanto rodando em http://localhost:" + PORT + "  (painel: /admin)"));
