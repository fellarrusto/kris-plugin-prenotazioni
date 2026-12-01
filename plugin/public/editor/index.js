import { ref as L, useId as Le, onMounted as ve, onBeforeUnmount as Ue, openBlock as l, createElementBlock as o, withModifiers as be, unref as V, normalizeStyle as Te, normalizeClass as Z, createElementVNode as e, toDisplayString as c, renderSlot as we, createVNode as B, createCommentVNode as w, watch as pe, computed as T, Fragment as S, renderList as E, createBlock as G, withCtx as P, createTextVNode as k, withDirectives as A, vModelText as N, vModelCheckbox as Me, inject as ce, reactive as Ee, vModelRadio as me, vModelSelect as ge, shallowRef as Re, provide as Se, resolveDynamicComponent as Pe } from "vue";
import { pluginApi as Oe, KIcon as W, useUiStore as ae, KSwitch as he, RichText as Ne, useSiteStore as Fe } from "@kris/editor";
const R = Oe("prenotazioni"), Ce = {
  pending: { label: "Da approvare", tone: "warn" },
  confirmed: { label: "Confermata", tone: "" },
  arrived: { label: "Arrivati", tone: "ok" },
  noshow: { label: "Non presentati", tone: "muted" },
  cancelled: { label: "Annullata", tone: "danger" },
  rejected: { label: "Rifiutata", tone: "danger" }
}, Ae = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"], qe = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"], xe = (x) => String(x).padStart(2, "0"), re = (x) => `${x.getFullYear()}-${xe(x.getMonth() + 1)}-${xe(x.getDate())}`, ye = (x) => /* @__PURE__ */ new Date(`${x}T00:00:00`);
function Be(x, $) {
  const g = ye(x);
  return g.setDate(g.getDate() + $), re(g);
}
function De(x, $) {
  const g = ye(`${x}-01`);
  return g.setMonth(g.getMonth() + $), re(g).slice(0, 7);
}
const Ie = (x) => new Intl.DateTimeFormat("it-IT", x), de = (x) => Ie({ weekday: "long", day: "numeric", month: "long" }).format(ye(x));
function Ve(x) {
  const $ = Ie({ month: "long", year: "numeric" }).format(ye(`${x}-01`));
  return $.charAt(0).toUpperCase() + $.slice(1);
}
const J = (x, $, g) => `${x} ${x === 1 ? $ : g}`;
function Ge(x, $, g = "text/csv;charset=utf-8") {
  const _ = URL.createObjectURL(new Blob([$], { type: g })), i = document.createElement("a");
  i.href = _, i.download = x, document.body.appendChild(i), i.click(), i.remove(), setTimeout(() => URL.revokeObjectURL(_), 1e3);
}
const Ke = ["role", "aria-labelledby"], Ye = { class: "pz-dialog-in" }, We = { class: "dialog-head" }, He = { class: "pz-dialog-title" }, Qe = ["id"], Xe = { class: "dialog-body" }, Je = {
  key: 0,
  class: "dialog-foot"
}, ee = {
  __name: "Modal",
  props: {
    title: { type: String, required: !0 },
    width: { type: String, default: "520px" },
    drawer: Boolean,
    alert: Boolean
  },
  emits: ["close"],
  setup(x, { emit: $ }) {
    const g = x, _ = $, i = L(null), t = Le();
    let b = null;
    ve(() => {
      var u;
      b = document.activeElement, (u = i.value) == null || u.showModal();
    }), Ue(() => {
      var u;
      (u = i.value) == null || u.close(), b && document.contains(b) && b.focus();
    });
    function v(u) {
      if (u.target !== i.value) return;
      const d = i.value.getBoundingClientRect();
      (u.clientX < d.left || u.clientX > d.right || u.clientY < d.top || u.clientY > d.bottom) && _("close");
    }
    return (u, d) => (l(), o("dialog", {
      ref_key: "el",
      ref: i,
      class: Z(["pz-dialog", { "pz-drawer": g.drawer }]),
      style: Te({ "--pz-w": g.width }),
      role: g.alert ? "alertdialog" : "dialog",
      "aria-labelledby": V(t),
      onCancel: d[1] || (d[1] = be((a) => _("close"), ["prevent"])),
      onClick: v
    }, [
      e("div", Ye, [
        e("div", We, [
          e("div", He, [
            e("h2", { id: V(t) }, c(g.title), 9, Qe),
            we(u.$slots, "subtitle")
          ]),
          g.alert ? w("", !0) : (l(), o("button", {
            key: 0,
            type: "button",
            class: "pz-icon-btn",
            "aria-label": "Chiudi",
            onClick: d[0] || (d[0] = (a) => _("close"))
          }, [
            B(V(W), { name: "close" })
          ]))
        ]),
        e("div", Xe, [
          we(u.$slots, "default")
        ]),
        u.$slots.foot ? (l(), o("div", Je, [
          we(u.$slots, "foot")
        ])) : w("", !0)
      ])
    ], 46, Ke));
  }
}, Ze = { class: "field-label" }, et = ["for"], tt = ["id", "value", "disabled"], lt = ["value"], je = {
  __name: "TimeSelect",
  props: {
    modelValue: { type: String, default: "" },
    date: { type: String, default: "" },
    people: { type: Number, default: 1 },
    exclude: { type: Number, default: -1 },
    current: { type: String, default: "" },
    disabled: Boolean
  },
  emits: ["update:modelValue", "info"],
  setup(x, { emit: $ }) {
    const g = x, _ = $, i = Le(), t = L(null);
    pe(
      () => g.date,
      async (d) => {
        if (t.value = null, !!/^\d{4}-\d{2}-\d{2}$/.test(d || ""))
          try {
            t.value = (await R.get("day-get", { date: d })).day;
          } catch {
            t.value = null;
          }
      },
      { immediate: !0 }
    );
    const b = T(() => {
      var a;
      const d = [];
      for (const s of ((a = t.value) == null ? void 0 : a.bands) || [])
        for (const U of s.slots) {
          const I = U.time === g.current ? g.people : 0, j = t.value.capacity - U.booked + I;
          d.push({ time: U.time, left: j, off: U.off });
        }
      return g.modelValue && !d.some((s) => s.time === g.modelValue) && d.unshift({ time: g.modelValue, left: null, off: !1 }), d;
    }), v = T(() => b.value.find((d) => d.time === g.modelValue)), u = T(() => {
      if (!t.value) return "";
      if (!t.value.open) return "Questo giorno è chiuso: la prenotazione si salva lo stesso.";
      const d = v.value;
      return !d || d.left === null ? "" : d.off ? `Le ${d.time} sono disattivate in questo giorno.` : d.left - g.people < 0 ? `Alle ${d.time} restano ${Math.max(0, d.left)} posti: la superi, ma si può.` : `Alle ${d.time} restano ${d.left} posti.`;
    });
    return pe(u, (d) => _("info", d), { immediate: !0 }), (d, a) => (l(), o("div", Ze, [
      e("label", { for: V(i) }, "Ora", 8, et),
      e("select", {
        id: V(i),
        class: "input",
        value: g.modelValue,
        disabled: g.disabled || !g.date,
        onChange: a[0] || (a[0] = (s) => _("update:modelValue", s.target.value))
      }, [
        a[1] || (a[1] = e("option", {
          value: "",
          disabled: ""
        }, "Scegli", -1)),
        (l(!0), o(S, null, E(b.value, (s) => (l(), o("option", {
          key: s.time,
          value: s.time
        }, c(s.time) + c(s.off ? " · disattivato" : s.left !== null && s.left < g.people ? " · pieno" : ""), 9, lt))), 128))
      ], 40, tt)
    ]));
  }
}, nt = { class: "muted pz-m0" }, at = { class: "mono" }, ot = { class: "pz-contacts" }, st = ["href"], it = ["href"], ut = {
  key: 2,
  class: "muted"
}, rt = {
  key: 0,
  class: "pz-alert pz-alert-danger"
}, dt = { class: "pz-grid3" }, pt = { class: "field-label" }, vt = ["disabled"], mt = { class: "field-label" }, ct = ["disabled"], bt = {
  key: 1,
  class: "muted pz-small pz-m0"
}, yt = {
  key: 2,
  class: "pz-row-btns"
}, ft = ["disabled"], gt = ["disabled"], zt = {
  key: 3,
  class: "pz-row-btns"
}, kt = ["disabled"], $t = {
  key: 4,
  class: "pz-row-btns"
}, _t = ["disabled"], wt = {
  key: 5,
  class: "muted pz-m0"
}, ht = { class: "field-label" }, Ct = { class: "pz-history" }, Vt = { key: 0 }, Ut = { class: "mono" }, St = { class: "mono" }, At = ["disabled"], xt = { class: "pz-m0" }, Lt = {
  key: 0,
  class: "pz-check"
}, Mt = { class: "field-label" }, Nt = ["disabled"], qt = {
  __name: "BookingDetail",
  props: { id: { type: Number, required: !0 } },
  emits: ["close", "changed", "review"],
  setup(x, { emit: $ }) {
    const g = x, _ = $, i = ae(), t = L(null), b = L({ people: 0, date: "", time: "", internal_notes: "" }), v = L(!1), u = L(!1), d = L({ send: !0, reason: "" });
    async function a() {
      try {
        t.value = await R.get("bookings-get", { id: g.id }), b.value = { people: t.value.people, date: t.value.date, time: t.value.time, internal_notes: t.value.internal_notes };
      } catch (D) {
        i.toast(D.message), _("close");
      }
    }
    ve(a);
    const s = T(() => t.value && ["pending", "confirmed"].includes(t.value.status)), U = T(() => t.value && ["pending", "confirmed", "arrived"].includes(t.value.status)), I = T(() => t.value && (b.value.date !== t.value.date || b.value.time !== t.value.time || Number(b.value.people) !== t.value.people)), j = T(() => t.value && (I.value || b.value.internal_notes !== t.value.internal_notes));
    async function M() {
      v.value = !0;
      try {
        const D = await R.post("bookings-update", { id: g.id, ...b.value, people: Number(b.value.people) });
        let z = "Modifiche salvate.";
        D.email === !0 && (z += " Il cliente riceve la nuova conferma."), D.email === !1 && (z += " La nuova conferma non è partita."), D.warning && (z += " " + D.warning), _("changed", z), _("close");
      } catch (D) {
        i.toast(D.message);
      } finally {
        v.value = !1;
      }
    }
    async function r(D, z, y = {}) {
      v.value = !0;
      try {
        const X = await R.post("bookings-status", { id: g.id, status: D, ...y });
        _("changed", z + (X.email === !1 ? " L’email non è partita." : "")), _("close");
      } catch (X) {
        i.toast(X.message);
      } finally {
        v.value = !1;
      }
    }
    async function f() {
      const D = t.value.people, z = t.value.time;
      await r("cancelled", `Prenotazione annullata. ${D} ${D === 1 ? "posto" : "posti"} di nuovo liberi alle ${z}.`, {
        send_email: d.value.send && !!t.value.email,
        reason: d.value.reason
      });
    }
    async function C() {
      try {
        const D = await R.post("bookings-resend", { id: g.id });
        i.toast(D.email ? "Email inviata di nuovo." : "L’email non è partita neanche stavolta: controlla l’indirizzo o l’hosting."), await a(), _("changed");
      } catch (D) {
        i.toast(D.message);
      }
    }
    return pe(
      () => b.value.date,
      (D, z) => {
        z && D !== z && (b.value.time = "");
      }
    ), (D, z) => (l(), o(S, null, [
      t.value && !u.value ? (l(), G(ee, {
        key: 0,
        title: t.value.name,
        drawer: "",
        width: "460px",
        onClose: z[10] || (z[10] = (y) => _("close"))
      }, {
        subtitle: P(() => {
          var y;
          return [
            e("p", nt, [
              k(c((y = V(Ce)[t.value.status]) == null ? void 0 : y.label) + " · ", 1),
              e("span", at, c(t.value.code), 1),
              k(" · " + c(t.value.source === "panel" ? "dal pannello" : "dal sito"), 1)
            ])
          ];
        }),
        foot: P(() => [
          U.value ? (l(), o("button", {
            key: 0,
            type: "button",
            class: "btn pz-ghost pz-danger",
            onClick: z[9] || (z[9] = (y) => u.value = !0)
          }, "Annulla prenotazione")) : w("", !0),
          z[20] || (z[20] = e("span", { class: "pz-spacer" }, null, -1)),
          e("button", {
            type: "button",
            class: "btn btn-primary",
            disabled: !j.value || v.value || s.value && !b.value.time,
            onClick: M
          }, "Salva le modifiche", 8, At)
        ]),
        default: P(() => [
          e("div", ot, [
            t.value.phone ? (l(), o("a", {
              key: 0,
              href: `tel:${t.value.phone.replace(/\s/g, "")}`
            }, c(t.value.phone), 9, st)) : w("", !0),
            t.value.email ? (l(), o("a", {
              key: 1,
              href: `mailto:${t.value.email}`
            }, c(t.value.email), 9, it)) : w("", !0),
            t.value.notes ? (l(), o("span", ut, "«" + c(t.value.notes) + "»", 1)) : w("", !0)
          ]),
          t.value.email_failed ? (l(), o("div", rt, [
            z[15] || (z[15] = e("span", null, "L'ultima email al cliente non è partita.", -1)),
            e("button", {
              type: "button",
              class: "btn btn-white btn-small",
              onClick: C
            }, "Riprova l'invio")
          ])) : w("", !0),
          e("div", dt, [
            e("label", pt, [
              z[16] || (z[16] = k("Persone", -1)),
              A(e("input", {
                "onUpdate:modelValue": z[0] || (z[0] = (y) => b.value.people = y),
                class: "input",
                type: "number",
                min: "1",
                disabled: !s.value
              }, null, 8, vt), [
                [N, b.value.people]
              ])
            ]),
            e("label", mt, [
              z[17] || (z[17] = k("Data", -1)),
              A(e("input", {
                "onUpdate:modelValue": z[1] || (z[1] = (y) => b.value.date = y),
                class: "input",
                type: "date",
                disabled: !s.value
              }, null, 8, ct), [
                [N, b.value.date]
              ])
            ]),
            B(je, {
              modelValue: b.value.time,
              "onUpdate:modelValue": z[2] || (z[2] = (y) => b.value.time = y),
              date: b.value.date,
              people: Number(b.value.people),
              exclude: t.value.id,
              current: t.value.date === b.value.date ? t.value.time : "",
              disabled: !s.value
            }, null, 8, ["modelValue", "date", "people", "exclude", "current", "disabled"])
          ]),
          s.value ? (l(), o("p", bt, "Se cambi data, ora o persone il cliente riceve una nuova conferma.")) : w("", !0),
          t.value.status === "confirmed" ? (l(), o("div", yt, [
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: v.value,
              onClick: z[3] || (z[3] = (y) => r("arrived", `${t.value.name}: arrivati.`))
            }, "Segna come arrivati", 8, ft),
            e("button", {
              type: "button",
              class: "btn btn-white",
              disabled: v.value,
              onClick: z[4] || (z[4] = (y) => r("noshow", `${t.value.name}: non presentati.`))
            }, "Non presentati", 8, gt)
          ])) : t.value.status === "pending" ? (l(), o("div", zt, [
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: v.value,
              onClick: z[5] || (z[5] = (y) => r("confirmed", "Prenotazione confermata. Il cliente riceve l’email."))
            }, "Accetta", 8, kt),
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: z[6] || (z[6] = (y) => _("review"))
            }, "Rifiuta…")
          ])) : t.value.status === "arrived" || t.value.status === "noshow" ? (l(), o("div", $t, [
            e("button", {
              type: "button",
              class: "btn btn-white",
              disabled: v.value,
              onClick: z[7] || (z[7] = (y) => r("confirmed", `${t.value.name}: di nuovo confermata.`))
            }, "Torna a confermata", 8, _t)
          ])) : w("", !0),
          t.value.reason && (t.value.status === "cancelled" || t.value.status === "rejected") ? (l(), o("p", wt, "Motivo: " + c(t.value.reason), 1)) : w("", !0),
          e("label", ht, [
            z[18] || (z[18] = k("Note interne", -1)),
            A(e("textarea", {
              "onUpdate:modelValue": z[8] || (z[8] = (y) => b.value.internal_notes = y),
              class: "input",
              rows: "2",
              placeholder: "Le vede solo chi usa il pannello"
            }, null, 512), [
              [N, b.value.internal_notes]
            ])
          ]),
          e("details", Ct, [
            z[19] || (z[19] = e("summary", null, "Cronologia", -1)),
            e("ul", null, [
              t.value.terms_version ? (l(), o("li", Vt, "Condizioni accettate: versione " + c(t.value.terms_version), 1)) : w("", !0),
              (l(!0), o(S, null, E(t.value.history, (y, X) => (l(), o("li", {
                key: "h" + X
              }, [
                e("span", Ut, c(y.at), 1),
                e("span", null, [
                  k(c(y.what), 1),
                  y.by ? (l(), o(S, { key: 0 }, [
                    k(" · " + c(y.by), 1)
                  ], 64)) : w("", !0)
                ])
              ]))), 128)),
              (l(!0), o(S, null, E(t.value.emails, (y, X) => (l(), o("li", {
                key: "m" + X
              }, [
                e("span", St, c(y.at), 1),
                e("span", {
                  class: Z({ "pz-danger": !y.ok })
                }, "Email «" + c(y.type) + "» a " + c(y.to) + ": " + c(y.ok ? "inviata" : "non partita"), 3)
              ]))), 128))
            ])
          ])
        ]),
        _: 1
      }, 8, ["title"])) : w("", !0),
      t.value && u.value ? (l(), G(ee, {
        key: 1,
        title: `Annullare la prenotazione di ${t.value.name}?`,
        alert: "",
        width: "460px",
        onClose: z[14] || (z[14] = (y) => u.value = !1)
      }, {
        foot: P(() => [
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: z[13] || (z[13] = (y) => u.value = !1)
          }, "Tieni la prenotazione"),
          e("button", {
            type: "button",
            class: "btn btn-danger",
            disabled: v.value,
            onClick: f
          }, [
            B(V(W), { name: "close" }),
            z[24] || (z[24] = k("Annulla prenotazione", -1))
          ], 8, Nt)
        ]),
        default: P(() => [
          e("p", xt, c(t.value.people === 1 ? "Il posto" : `I ${t.value.people} posti`) + " delle " + c(t.value.time) + " di " + c(V(de)(t.value.date)) + " tornano prenotabili sul sito. Non si può tornare indietro: per ripristinarla dovrai crearne una nuova. ", 1),
          t.value.email ? (l(), o("label", Lt, [
            A(e("input", {
              "onUpdate:modelValue": z[11] || (z[11] = (y) => d.value.send = y),
              type: "checkbox"
            }, null, 512), [
              [Me, d.value.send]
            ]),
            z[21] || (z[21] = k()),
            e("span", null, "Invia l'email «Annullata» a " + c(t.value.email), 1)
          ])) : w("", !0),
          e("label", Mt, [
            z[22] || (z[22] = k("Motivo ", -1)),
            z[23] || (z[23] = e("span", { class: "muted" }, "Facoltativo, compare nell'email.", -1)),
            A(e("input", {
              "onUpdate:modelValue": z[12] || (z[12] = (y) => d.value.reason = y),
              class: "input",
              placeholder: "Per esempio: ci ha chiamato per disdire"
            }, null, 512), [
              [N, d.value.reason]
            ])
          ])
        ]),
        _: 1
      }, 8, ["title"])) : w("", !0)
    ], 64));
  }
}, Dt = {
  key: 0,
  class: "pz-empty"
}, It = { class: "pz-req-top" }, jt = { class: "pz-grow" }, Tt = { class: "pz-strong" }, Et = { class: "muted" }, Rt = { class: "muted pz-small" }, Pt = { class: "mono" }, Ot = {
  key: 0,
  class: "muted pz-small"
}, Ft = {
  key: 0,
  class: "pz-row-btns"
}, Bt = ["onClick"], Gt = ["disabled", "onClick"], Kt = {
  key: 0,
  class: "pz-reject"
}, Yt = { class: "pz-fieldset" }, Wt = ["onUpdate:modelValue", "name", "value"], Ht = { class: "pz-radio" }, Qt = ["onUpdate:modelValue", "name", "value"], Xt = { class: "pz-radio" }, Jt = ["onUpdate:modelValue", "name", "value"], Zt = ["onUpdate:modelValue"], el = { class: "pz-row-btns pz-end" }, tl = ["onClick"], ll = ["disabled", "onClick"], nl = {
  __name: "ReviewDialog",
  emits: ["close", "changed"],
  setup(x, { emit: $ }) {
    const g = $, _ = ae(), i = ce("pz-go"), t = L(null), b = Ee({});
    ve(async () => {
      try {
        t.value = (await R.get("bookings-pending")).rows;
      } catch (d) {
        _.toast(d.message), t.value = [];
      }
    });
    const v = (d) => b[d] ?? (b[d] = { mode: "", label: "", pick: 0, custom: "", busy: !1 });
    async function u(d, a) {
      const s = v(d.id);
      let U = "";
      if (a === "rejected") {
        const I = d.reasons || [];
        if (s.pick < I.length) U = I[s.pick];
        else if (s.pick === I.length + 1 && (U = s.custom.trim(), !U))
          return _.toast("Scrivi il motivo, oppure scegli «Nessun motivo».");
      }
      s.busy = !0;
      try {
        const I = await R.post("bookings-status", { id: d.id, status: a, reason: U }), j = I.email === !1 ? "email non partita" : I.email ? "email inviata" : "senza email";
        s.mode = "done", s.label = (a === "confirmed" ? "Accettata, " : "Rifiutata, ") + j, s.ok = a === "confirmed", g("changed");
      } catch (I) {
        _.toast(I.message);
      } finally {
        s.busy = !1;
      }
    }
    return (d, a) => (l(), G(ee, {
      title: "Richieste da approvare",
      width: "600px",
      onClose: a[2] || (a[2] = (s) => g("close"))
    }, {
      foot: P(() => [
        e("button", {
          type: "button",
          class: "btn btn-primary",
          onClick: a[1] || (a[1] = (s) => g("close"))
        }, "Fatto")
      ]),
      default: P(() => [
        a[6] || (a[6] = e("p", { class: "muted pz-m0" }, "Finché non decidi, i posti restano occupati. Il cliente riceve un'email con la tua risposta.", -1)),
        t.value && !t.value.length ? (l(), o("p", Dt, "Nessuna richiesta in attesa.")) : w("", !0),
        (l(!0), o(S, null, E(t.value || [], (s) => (l(), o("div", {
          key: s.id,
          class: "pz-req"
        }, [
          e("div", It, [
            e("div", jt, [
              e("div", Tt, [
                k(c(s.name) + " ", 1),
                e("span", Et, "· " + c(s.people) + " persone", 1)
              ]),
              e("div", Rt, [
                k(c(s.when) + " · ", 1),
                e("span", Pt, c(s.phone), 1)
              ]),
              s.notes ? (l(), o("div", Ot, "«" + c(s.notes) + "»", 1)) : w("", !0)
            ]),
            v(s.id).mode ? v(s.id).mode === "done" ? (l(), o("span", {
              key: 1,
              class: Z(["pz-small", v(s.id).ok ? "pz-ok" : "pz-danger"])
            }, c(v(s.id).label), 3)) : w("", !0) : (l(), o("div", Ft, [
              e("button", {
                type: "button",
                class: "btn btn-white btn-small",
                onClick: (U) => v(s.id).mode = "rejecting"
              }, "Rifiuta", 8, Bt),
              e("button", {
                type: "button",
                class: "btn btn-primary btn-small",
                disabled: v(s.id).busy,
                onClick: (U) => u(s, "confirmed")
              }, "Accetta", 8, Gt)
            ]))
          ]),
          v(s.id).mode === "rejecting" ? (l(), o("div", Kt, [
            e("fieldset", Yt, [
              a[5] || (a[5] = e("legend", { class: "pz-strong" }, [
                k("Motivo "),
                e("span", { class: "muted" }, "· lo legge il cliente nell'email")
              ], -1)),
              (l(!0), o(S, null, E(s.reasons, (U, I) => (l(), o("label", {
                key: I,
                class: "pz-radio"
              }, [
                A(e("input", {
                  "onUpdate:modelValue": (j) => v(s.id).pick = j,
                  type: "radio",
                  name: `rsn-${s.id}`,
                  value: I
                }, null, 8, Wt), [
                  [me, v(s.id).pick]
                ]),
                k(c(U), 1)
              ]))), 128)),
              e("label", Ht, [
                A(e("input", {
                  "onUpdate:modelValue": (U) => v(s.id).pick = U,
                  type: "radio",
                  name: `rsn-${s.id}`,
                  value: s.reasons.length
                }, null, 8, Qt), [
                  [me, v(s.id).pick]
                ]),
                a[3] || (a[3] = k("Nessun motivo nell'email", -1))
              ]),
              e("label", Xt, [
                A(e("input", {
                  "onUpdate:modelValue": (U) => v(s.id).pick = U,
                  type: "radio",
                  name: `rsn-${s.id}`,
                  value: s.reasons.length + 1
                }, null, 8, Jt), [
                  [me, v(s.id).pick]
                ]),
                a[4] || (a[4] = k("Altro motivo…", -1))
              ])
            ]),
            v(s.id).pick === s.reasons.length + 1 ? A((l(), o("textarea", {
              key: 0,
              "onUpdate:modelValue": (U) => v(s.id).custom = U,
              class: "input",
              rows: "2",
              "aria-label": "Scrivi il motivo",
              placeholder: "Scrivi il motivo"
            }, null, 8, Zt)), [
              [N, v(s.id).custom]
            ]) : w("", !0),
            e("a", {
              href: "#/app/prenotazioni/impostazioni",
              class: "muted pz-small",
              onClick: a[0] || (a[0] = be((U) => (g("close"), V(i)("impostazioni")), ["prevent"]))
            }, "Modifica l'elenco dei motivi in Impostazioni"),
            e("div", el, [
              e("button", {
                type: "button",
                class: "btn pz-ghost btn-small",
                onClick: (U) => v(s.id).mode = ""
              }, "Indietro", 8, tl),
              e("button", {
                type: "button",
                class: "btn btn-danger btn-small",
                disabled: v(s.id).busy,
                onClick: (U) => u(s, "rejected")
              }, "Rifiuta e avvisa il cliente", 8, ll)
            ])
          ])) : w("", !0)
        ]))), 128))
      ]),
      _: 1
    }));
  }
}, al = { class: "pz-grid3" }, ol = { class: "field-label" }, sl = { class: "field-label" }, il = {
  key: 0,
  class: "muted pz-small pz-m0"
}, ul = { class: "pz-grid2" }, rl = { class: "field-label" }, dl = { class: "field-label" }, pl = { class: "field-label" }, vl = { class: "field-label" }, ml = { class: "field-label" }, cl = { class: "pz-check" }, bl = ["disabled"], yl = {
  __name: "NewBooking",
  props: { date: { type: String, default: "" } },
  emits: ["close", "saved"],
  setup(x, { emit: $ }) {
    const g = x, _ = $, i = ae(), t = L({ people: 2, date: g.date, time: "", first_name: "", last_name: "", phone: "", email: "", notes: "", send_email: !0 }), b = L(""), v = L(!1);
    async function u() {
      v.value = !0;
      try {
        const d = await R.post("bookings-create", { ...t.value, people: Number(t.value.people) });
        let a = `Prenotazione salvata per le ${d.booking.time}.`;
        d.email === !0 && (a += " Il cliente riceve la conferma."), d.email === !1 && (a += " La conferma per email non è partita."), d.warning && (a += " " + d.warning), _("saved", a), _("close");
      } catch (d) {
        i.toast(d.message);
      } finally {
        v.value = !1;
      }
    }
    return (d, a) => (l(), G(ee, {
      title: "Nuova prenotazione",
      width: "560px",
      onClose: a[11] || (a[11] = (s) => _("close"))
    }, {
      foot: P(() => [
        e("button", {
          type: "button",
          class: "btn btn-white",
          onClick: a[10] || (a[10] = (s) => _("close"))
        }, "Annulla"),
        e("button", {
          type: "submit",
          form: "pz-new",
          class: "btn btn-primary",
          disabled: v.value || !t.value.time
        }, "Salva prenotazione", 8, bl)
      ]),
      default: P(() => [
        e("form", {
          id: "pz-new",
          class: "pz-form",
          onSubmit: be(u, ["prevent"])
        }, [
          e("div", al, [
            e("label", ol, [
              a[12] || (a[12] = k("Persone", -1)),
              A(e("input", {
                "onUpdate:modelValue": a[0] || (a[0] = (s) => t.value.people = s),
                class: "input",
                type: "number",
                min: "1",
                required: ""
              }, null, 512), [
                [N, t.value.people]
              ])
            ]),
            e("label", sl, [
              a[13] || (a[13] = k("Data", -1)),
              A(e("input", {
                "onUpdate:modelValue": a[1] || (a[1] = (s) => t.value.date = s),
                class: "input",
                type: "date",
                required: ""
              }, null, 512), [
                [N, t.value.date]
              ])
            ]),
            B(je, {
              modelValue: t.value.time,
              "onUpdate:modelValue": a[2] || (a[2] = (s) => t.value.time = s),
              date: t.value.date,
              people: Number(t.value.people),
              onInfo: a[3] || (a[3] = (s) => b.value = s)
            }, null, 8, ["modelValue", "date", "people"])
          ]),
          b.value ? (l(), o("p", il, c(b.value), 1)) : w("", !0),
          e("div", ul, [
            e("label", rl, [
              a[14] || (a[14] = k("Nome", -1)),
              A(e("input", {
                "onUpdate:modelValue": a[4] || (a[4] = (s) => t.value.first_name = s),
                class: "input",
                autocomplete: "off",
                required: ""
              }, null, 512), [
                [N, t.value.first_name]
              ])
            ]),
            e("label", dl, [
              a[15] || (a[15] = k("Cognome", -1)),
              A(e("input", {
                "onUpdate:modelValue": a[5] || (a[5] = (s) => t.value.last_name = s),
                class: "input",
                autocomplete: "off"
              }, null, 512), [
                [N, t.value.last_name]
              ])
            ]),
            e("label", pl, [
              a[16] || (a[16] = k("Telefono", -1)),
              A(e("input", {
                "onUpdate:modelValue": a[6] || (a[6] = (s) => t.value.phone = s),
                class: "input",
                type: "tel",
                autocomplete: "off"
              }, null, 512), [
                [N, t.value.phone]
              ])
            ]),
            e("label", vl, [
              a[17] || (a[17] = k("Email ", -1)),
              a[18] || (a[18] = e("span", { class: "muted" }, "Facoltativa", -1)),
              A(e("input", {
                "onUpdate:modelValue": a[7] || (a[7] = (s) => t.value.email = s),
                class: "input",
                type: "email",
                autocomplete: "off"
              }, null, 512), [
                [N, t.value.email]
              ])
            ])
          ]),
          e("label", ml, [
            a[19] || (a[19] = k("Note", -1)),
            A(e("textarea", {
              "onUpdate:modelValue": a[8] || (a[8] = (s) => t.value.notes = s),
              class: "input",
              rows: "2"
            }, null, 512), [
              [N, t.value.notes]
            ])
          ]),
          e("label", cl, [
            A(e("input", {
              "onUpdate:modelValue": a[9] || (a[9] = (s) => t.value.send_email = s),
              type: "checkbox"
            }, null, 512), [
              [Me, t.value.send_email]
            ]),
            a[20] || (a[20] = k()),
            a[21] || (a[21] = e("span", null, "Invia la conferma per email, se c'è l'indirizzo", -1))
          ])
        ], 32)
      ]),
      _: 1
    }));
  }
}, fl = { class: "pz-grid2" }, gl = { class: "field-label" }, zl = { class: "field-label" }, kl = { class: "field-label" }, $l = ["disabled"], _l = {
  __name: "ExportDialog",
  props: { date: { type: String, default: "" } },
  emits: ["close"],
  setup(x, { emit: $ }) {
    const g = x, _ = $, i = ae(), t = ye(g.date || re(/* @__PURE__ */ new Date())), b = L({
      from: re(new Date(t.getFullYear(), t.getMonth(), 1)),
      to: re(new Date(t.getFullYear(), t.getMonth() + 1, 0)),
      status: "all"
    }), v = L(!1);
    async function u() {
      if (b.value.to < b.value.from) return i.toast("La fine viene prima dell’inizio.");
      v.value = !0;
      try {
        const d = await R.get("bookings-export", b.value);
        Ge(d.filename, d.csv), i.toast(`File ${d.filename} scaricato: ${d.count} ${d.count === 1 ? "prenotazione" : "prenotazioni"}.`), _("close");
      } catch (d) {
        i.toast(d.message);
      } finally {
        v.value = !1;
      }
    }
    return (d, a) => (l(), G(ee, {
      title: "Esporta CSV",
      width: "440px",
      onClose: a[4] || (a[4] = (s) => _("close"))
    }, {
      foot: P(() => [
        e("button", {
          type: "button",
          class: "btn btn-white",
          onClick: a[3] || (a[3] = (s) => _("close"))
        }, "Annulla"),
        e("button", {
          type: "button",
          class: "btn btn-primary",
          disabled: v.value,
          onClick: u
        }, "Scarica il file", 8, $l)
      ]),
      default: P(() => [
        e("div", fl, [
          e("label", gl, [
            a[5] || (a[5] = k("Dal", -1)),
            A(e("input", {
              "onUpdate:modelValue": a[0] || (a[0] = (s) => b.value.from = s),
              class: "input",
              type: "date"
            }, null, 512), [
              [N, b.value.from]
            ])
          ]),
          e("label", zl, [
            a[6] || (a[6] = k("Al", -1)),
            A(e("input", {
              "onUpdate:modelValue": a[1] || (a[1] = (s) => b.value.to = s),
              class: "input",
              type: "date"
            }, null, 512), [
              [N, b.value.to]
            ])
          ])
        ]),
        e("label", kl, [
          a[8] || (a[8] = k("Stato ", -1)),
          A(e("select", {
            "onUpdate:modelValue": a[2] || (a[2] = (s) => b.value.status = s),
            class: "input"
          }, [...a[7] || (a[7] = [
            e("option", { value: "all" }, "Tutti gli stati", -1),
            e("option", { value: "active" }, "Solo confermate e arrivati", -1)
          ])], 512), [
            [ge, b.value.status]
          ])
        ]),
        a[9] || (a[9] = e("p", { class: "muted pz-m0" }, "Il file si apre con Excel o Numbers.", -1))
      ]),
      _: 1
    }));
  }
}, wl = { class: "pz-body" }, hl = {
  key: 0,
  class: "alert alert-error",
  role: "alert"
}, Cl = { class: "pz-daybar" }, Vl = { class: "pz-h2" }, Ul = { class: "muted" }, Sl = { class: "pz-banner-text" }, Al = { class: "muted" }, xl = {
  key: 1,
  class: "pz-note"
}, Ll = {
  class: "pz-card pz-table-card",
  "aria-label": "Prenotazioni del giorno"
}, Ml = {
  key: 0,
  class: "pz-empty"
}, Nl = {
  key: 1,
  class: "pz-table"
}, ql = { class: "mono pz-strong" }, Dl = ["onClick"], Il = {
  key: 0,
  class: "pz-sub pz-danger"
}, jl = {
  key: 1,
  class: "pz-sub"
}, Tl = { class: "mono" }, El = { class: "mono pz-small" }, Rl = ["href"], Pl = { class: "pz-c-act" }, Ol = ["disabled", "onClick"], Fl = ["disabled", "onClick"], Bl = ["disabled", "onClick"], Gl = {
  key: 2,
  class: "muted"
}, Kl = {
  __name: "Bookings",
  props: { query: { type: Object, default: () => ({}) } },
  setup(x) {
    const $ = x, g = ae(), _ = ce("pz-go"), i = ce("pz-actions"), t = L(null), b = L(""), v = L($.query.new ? "new" : null), u = L(null), d = L(null), a = T(() => /^\d{4}-\d{2}-\d{2}$/.test($.query.date || "") ? $.query.date : ""), s = T(() => {
      if (!t.value) return "";
      const f = de(t.value.date);
      return t.value.date === t.value.today ? `Oggi, ${f}` : f.charAt(0).toUpperCase() + f.slice(1);
    });
    async function U() {
      b.value = "";
      try {
        t.value = await R.get("bookings-day", a.value ? { date: a.value } : {});
      } catch (f) {
        b.value = f.message;
      }
    }
    pe(a, U, { immediate: !0 }), i.value = [
      { label: "Esporta CSV", run: () => v.value = "csv" },
      { label: "Nuova prenotazione", icon: "plus", primary: !0, run: () => v.value = "new" }
    ], Ue(() => i.value = []);
    function I(f) {
      _("", { date: Be(t.value.date, f) });
    }
    function j(f) {
      u.value = f.id, v.value = "detail";
    }
    async function M(f, C, D) {
      d.value = f.id;
      try {
        const z = await R.post("bookings-status", { id: f.id, status: C });
        g.toast(D + (z.email === !1 ? " L’email non è partita: riprova dal dettaglio." : "")), await U();
      } catch (z) {
        g.toast(z.message);
      } finally {
        d.value = null;
      }
    }
    function r(f) {
      f && g.toast(f), U();
    }
    return (f, C) => {
      var D, z;
      return l(), o("div", wl, [
        b.value ? (l(), o("div", hl, [
          B(V(W), { name: "warning" }),
          e("p", null, c(b.value), 1)
        ])) : w("", !0),
        t.value ? (l(), o(S, { key: 1 }, [
          e("div", Cl, [
            e("button", {
              type: "button",
              class: "pz-icon-btn",
              "aria-label": "Giorno precedente",
              onClick: C[0] || (C[0] = (y) => I(-1))
            }, [
              B(V(W), { name: "back" })
            ]),
            e("h2", Vl, c(s.value), 1),
            e("button", {
              type: "button",
              class: "pz-icon-btn pz-flip",
              "aria-label": "Giorno successivo",
              onClick: C[1] || (C[1] = (y) => I(1))
            }, [
              B(V(W), { name: "back" })
            ]),
            e("span", Ul, c(V(J)(t.value.count, "prenotazione", "prenotazioni")) + " · " + c(V(J)(t.value.people, "persona", "persone")), 1),
            C[11] || (C[11] = e("span", { class: "pz-spacer" }, null, -1)),
            t.value.date !== t.value.today ? (l(), o("button", {
              key: 0,
              type: "button",
              class: "btn btn-white btn-small",
              onClick: C[2] || (C[2] = (y) => V(_)(""))
            }, "Oggi")) : w("", !0),
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: C[3] || (C[3] = (y) => V(_)("calendario", { month: t.value.date.slice(0, 7) }))
            }, [
              B(V(W), { name: "calendar" }),
              C[10] || (C[10] = k("Calendario", -1))
            ])
          ]),
          t.value.pending.count ? (l(), o("button", {
            key: 0,
            type: "button",
            class: "pz-banner",
            onClick: C[4] || (C[4] = (y) => v.value = "review")
          }, [
            C[12] || (C[12] = e("span", {
              class: "pz-dot",
              "aria-hidden": "true"
            }, null, -1)),
            e("span", Sl, [
              e("strong", null, c(V(J)(t.value.pending.count, "richiesta da approvare", "richieste da approvare")), 1),
              e("span", Al, " · la prima per " + c(t.value.pending.first), 1)
            ]),
            C[13] || (C[13] = e("span", { class: "pz-banner-cta" }, "Rivedi", -1))
          ])) : w("", !0),
          t.value.day.open ? w("", !0) : (l(), o("p", xl, c(t.value.day.reason === "rest" ? "Giorno di riposo." : t.value.day.reason === "manual" ? "Giorno chiuso da te." : "Giorno in chiusura.") + " " + c(t.value.day.message) + " Le prenotazioni già fatte restano qui sotto. ", 1)),
          e("section", Ll, [
            t.value.rows.length ? (l(), o("table", Nl, [
              C[15] || (C[15] = e("thead", null, [
                e("tr", null, [
                  e("th", { class: "pz-c-time" }, "Ora"),
                  e("th", null, "Nome"),
                  e("th", { class: "pz-c-num" }, "Persone"),
                  e("th", null, "Telefono"),
                  e("th", null, "Stato"),
                  e("th", { class: "pz-c-act" }, [
                    e("span", { class: "sr-only" }, "Azioni")
                  ])
                ])
              ], -1)),
              e("tbody", null, [
                (l(!0), o(S, null, E(t.value.rows, (y) => {
                  var X, se;
                  return l(), o("tr", {
                    key: y.id,
                    class: Z({ "is-dim": y.status === "cancelled" || y.status === "rejected" })
                  }, [
                    e("td", ql, c(y.time), 1),
                    e("td", null, [
                      e("button", {
                        type: "button",
                        class: "pz-link",
                        onClick: (ie) => j(y)
                      }, c(y.name), 9, Dl),
                      y.email_failed ? (l(), o("span", Il, [
                        B(V(W), { name: "warning" }),
                        C[14] || (C[14] = k("Email non partita", -1))
                      ])) : w("", !0),
                      y.notes ? (l(), o("span", jl, c(y.notes), 1)) : w("", !0)
                    ]),
                    e("td", Tl, c(y.people), 1),
                    e("td", El, [
                      y.phone ? (l(), o("a", {
                        key: 0,
                        href: `tel:${y.phone.replace(/\s/g, "")}`
                      }, c(y.phone), 9, Rl)) : w("", !0)
                    ]),
                    e("td", null, [
                      e("span", {
                        class: Z(["pz-status", `is-${(X = V(Ce)[y.status]) == null ? void 0 : X.tone}`])
                      }, c((se = V(Ce)[y.status]) == null ? void 0 : se.label), 3)
                    ]),
                    e("td", Pl, [
                      y.status === "confirmed" ? (l(), o("button", {
                        key: 0,
                        type: "button",
                        class: "btn btn-white btn-small",
                        disabled: d.value === y.id,
                        onClick: (ie) => M(y, "arrived", `${y.name}: arrivati.`)
                      }, "Arrivati", 8, Ol)) : y.status === "pending" ? (l(), o("button", {
                        key: 1,
                        type: "button",
                        class: "btn btn-primary btn-small",
                        disabled: d.value === y.id,
                        onClick: (ie) => M(y, "confirmed", `${y.name}: prenotazione confermata.`)
                      }, "Accetta", 8, Fl)) : y.status === "arrived" || y.status === "noshow" ? (l(), o("button", {
                        key: 2,
                        type: "button",
                        class: "btn pz-ghost btn-small",
                        disabled: d.value === y.id,
                        onClick: (ie) => M(y, "confirmed", `${y.name}: di nuovo confermata.`)
                      }, "Annulla", 8, Bl)) : w("", !0)
                    ])
                  ], 2);
                }), 128))
              ])
            ])) : (l(), o("p", Ml, "Nessuna prenotazione in questo giorno."))
          ])
        ], 64)) : b.value ? w("", !0) : (l(), o("p", Gl, "Carico…")),
        v.value === "review" ? (l(), G(nl, {
          key: 3,
          onClose: C[5] || (C[5] = (y) => v.value = null),
          onChanged: U
        })) : w("", !0),
        v.value === "detail" ? (l(), G(qt, {
          key: 4,
          id: u.value,
          onClose: C[6] || (C[6] = (y) => v.value = null),
          onChanged: r,
          onReview: C[7] || (C[7] = (y) => v.value = "review")
        }, null, 8, ["id"])) : w("", !0),
        v.value === "new" ? (l(), G(yl, {
          key: 5,
          date: (D = t.value) == null ? void 0 : D.date,
          onClose: C[8] || (C[8] = (y) => v.value = null),
          onSaved: r
        }, null, 8, ["date"])) : w("", !0),
        v.value === "csv" ? (l(), G(_l, {
          key: 6,
          date: (z = t.value) == null ? void 0 : z.date,
          onClose: C[9] || (C[9] = (y) => v.value = null)
        }, null, 8, ["date"])) : w("", !0)
      ]);
    };
  }
}, Yl = { class: "pz-body" }, Wl = {
  key: 0,
  class: "alert alert-error",
  role: "alert"
}, Hl = { class: "pz-daybar" }, Ql = { class: "pz-h2" }, Xl = { class: "muted" }, Jl = ["aria-label"], Zl = {
  key: 0,
  class: "pz-month-empty"
}, en = ["href", "aria-label", "onClick"], tn = { class: "pz-month-n" }, ln = {
  key: 1,
  class: "pz-tag is-quiet"
}, nn = {
  __name: "MonthCalendar",
  props: { query: { type: Object, default: () => ({}) } },
  setup(x) {
    const $ = x, g = ce("pz-go"), _ = ce("pz-actions"), i = L(null), t = L(""), b = T(() => /^\d{4}-\d{2}$/.test($.query.month || "") ? $.query.month : "");
    pe(
      b,
      async () => {
        try {
          i.value = await R.get("bookings-month", b.value ? { month: b.value } : {});
        } catch (d) {
          t.value = d.message;
        }
      },
      { immediate: !0 }
    ), _.value = [{ label: "Nuova prenotazione", icon: "plus", primary: !0, run: () => g("", { new: "1" }) }], Ue(() => _.value = []);
    const v = T(() => {
      if (!i.value) return [];
      const d = i.value.days[0].weekday - 1;
      return [...Array.from({ length: d }, () => null), ...i.value.days];
    }), u = (d) => g("calendario", { month: De(i.value.month, d) });
    return (d, a) => (l(), o("div", Yl, [
      t.value ? (l(), o("div", Wl, [
        B(V(W), { name: "warning" }),
        e("p", null, c(t.value), 1)
      ])) : w("", !0),
      i.value ? (l(), o(S, { key: 1 }, [
        e("div", Hl, [
          e("button", {
            type: "button",
            class: "pz-icon-btn",
            "aria-label": "Mese precedente",
            onClick: a[0] || (a[0] = (s) => u(-1))
          }, [
            B(V(W), { name: "back" })
          ]),
          e("h2", Ql, c(V(Ve)(i.value.month)), 1),
          e("button", {
            type: "button",
            class: "pz-icon-btn pz-flip",
            "aria-label": "Mese successivo",
            onClick: a[1] || (a[1] = (s) => u(1))
          }, [
            B(V(W), { name: "back" })
          ]),
          e("span", Xl, c(V(J)(i.value.total, "prenotazione", "prenotazioni")) + " nel mese", 1),
          a[3] || (a[3] = e("span", { class: "pz-spacer" }, null, -1)),
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: a[2] || (a[2] = (s) => V(g)(""))
          }, "Torna all'elenco di oggi")
        ]),
        e("section", {
          class: "pz-card pz-month",
          "aria-label": V(Ve)(i.value.month)
        }, [
          (l(!0), o(S, null, E(V(qe), (s) => (l(), o("span", {
            key: s,
            class: "pz-month-wd",
            "aria-hidden": "true"
          }, c(s), 1))), 128)),
          (l(!0), o(S, null, E(v.value, (s, U) => (l(), o(S, { key: U }, [
            s ? (l(), o("a", {
              key: 1,
              class: Z(["pz-month-day", { "is-today": s.date === i.value.today, "is-past": s.past, "is-closed": s.reason }]),
              href: `#/app/prenotazioni?date=${s.date}`,
              "aria-label": `${s.day}${s.count ? ", " + V(J)(s.count, "prenotazione", "prenotazioni") : ""}${s.label ? ", " + s.label : ""}`,
              onClick: be((I) => V(g)("", { date: s.date }), ["prevent"])
            }, [
              e("span", tn, c(s.day), 1),
              s.count ? (l(), o("span", {
                key: 0,
                class: Z(["pz-tag", { "is-dark": s.date === i.value.today }])
              }, c(V(J)(s.count, "prenotazione", "prenotazioni")), 3)) : s.label ? (l(), o("span", ln, c(s.label), 1)) : w("", !0)
            ], 10, en)) : (l(), o("span", Zl))
          ], 64))), 128))
        ], 8, Jl),
        a[4] || (a[4] = e("p", { class: "muted pz-small" }, "Tocca un giorno per vedere le sue prenotazioni.", -1))
      ], 64)) : w("", !0)
    ]));
  }
}, an = { class: "pz-list-box" }, on = { class: "mono pz-small pz-w-when" }, sn = { class: "pz-grow" }, un = { class: "muted" }, rn = { class: "field-label" }, dn = ["disabled"], pn = {
  __name: "CancelMany",
  props: {
    list: { type: Array, required: !0 },
    // [{ id, when, name, people }]
    reason: { type: String, default: "" }
  },
  emits: ["close", "done"],
  setup(x, { emit: $ }) {
    const g = x, _ = $, i = ae(), t = L(g.reason), b = L(!1), v = g.list.length;
    async function u() {
      b.value = !0;
      try {
        const d = await R.post("bookings-cancel-many", { ids: g.list.map((s) => s.id), reason: t.value, send_email: !0 });
        let a = `${d.cancelled} ${d.cancelled === 1 ? "prenotazione annullata" : "prenotazioni annullate"}, email inviate.`;
        d.failed && (a = `${d.cancelled} annullate; ${d.failed} email non sono partite: le trovi segnate nell'elenco.`), _("done", a);
      } catch (d) {
        i.toast(d.message);
      } finally {
        b.value = !1;
      }
    }
    return (d, a) => (l(), G(ee, {
      title: `Annullare ${V(v) === 1 ? "una prenotazione" : V(v) + " prenotazioni"} e avvisare i clienti?`,
      alert: "",
      width: "480px",
      onClose: a[2] || (a[2] = (s) => _("close"))
    }, {
      foot: P(() => [
        e("button", {
          type: "button",
          class: "btn btn-white",
          onClick: a[1] || (a[1] = (s) => _("close"))
        }, "Non annullare"),
        e("button", {
          type: "button",
          class: "btn btn-danger",
          disabled: b.value,
          onClick: u
        }, "Annulla e invia le email", 8, dn)
      ]),
      default: P(() => [
        e("div", an, [
          (l(!0), o(S, null, E(g.list, (s) => (l(), o("div", {
            key: s.id,
            class: "pz-list-row"
          }, [
            e("span", on, c(s.when), 1),
            e("span", sn, c(s.name), 1),
            e("span", un, c(s.people) + " pers.", 1)
          ]))), 128))
        ]),
        a[5] || (a[5] = e("p", { class: "pz-m0" }, "Ognuno riceve l'email «Annullata». Non si può tornare indietro.", -1)),
        e("label", rn, [
          a[3] || (a[3] = k("Motivo ", -1)),
          a[4] || (a[4] = e("span", { class: "muted" }, "Facoltativo, compare nell'email", -1)),
          A(e("input", {
            "onUpdate:modelValue": a[0] || (a[0] = (s) => t.value = s),
            class: "input"
          }, null, 512), [
            [N, t.value]
          ])
        ])
      ]),
      _: 1
    }, 8, ["title"]));
  }
}, vn = { class: "pz-body pz-narrow" }, mn = {
  key: 0,
  class: "pz-card pz-daygrid"
}, cn = { class: "pz-mini" }, bn = { class: "pz-mini-head" }, yn = { class: "pz-strong pz-small" }, fn = { class: "pz-mini-grid" }, gn = { key: 0 }, zn = ["aria-pressed", "aria-label", "onClick"], kn = { class: "pz-dayslots" }, $n = { class: "pz-row-btns" }, _n = { class: "pz-h3 pz-grow" }, wn = { class: "muted pz-small" }, hn = { class: "pz-slots" }, Cn = ["aria-pressed", "aria-label", "disabled", "onClick"], Vn = { class: "mono" }, Un = { class: "pz-slot-sub" }, Sn = {
  key: 0,
  class: "pz-alert pz-alert-warn"
}, An = { class: "pz-grow" }, xn = {
  key: 1,
  class: "pz-note"
}, Ln = {
  key: 1,
  class: "pz-card pz-rows"
}, Mn = {
  key: 0,
  class: "muted pz-small"
}, Nn = ["aria-label", "onClick"], qn = { class: "muted pz-small pz-foot-note" }, Dn = {
  key: 2,
  class: "pz-card pz-rows"
}, In = { class: "pz-grow" }, jn = { class: "pz-strong" }, Tn = ["aria-label", "onClick"], En = { class: "pz-section-head" }, Rn = { class: "pz-card pz-rows" }, Pn = {
  key: 0,
  class: "pz-empty"
}, On = { class: "pz-grow" }, Fn = { class: "pz-strong" }, Bn = { class: "muted pz-small" }, Gn = ["onClick"], Kn = {
  key: 0,
  class: "pz-alert pz-alert-warn pz-full"
}, Yn = { class: "pz-grow" }, Wn = ["onClick"], Hn = ["onClick"], Qn = { class: "field-label" }, Xn = ["onUpdate:modelValue"], Jn = { class: "field-label" }, Zn = ["onUpdate:modelValue"], ea = ["disabled", "onClick"], ta = { class: "muted pz-small pz-m0" }, la = ["disabled"], na = {
  key: 0,
  class: "pz-grid2"
}, aa = { class: "field-label" }, oa = { class: "field-label" }, sa = {
  key: 1,
  class: "field-label"
}, ia = ["value"], ua = {
  key: 2,
  class: "field-label"
}, ra = { class: "pz-inline" }, da = { class: "muted" }, pa = { class: "muted pz-small pz-m0" }, va = ["disabled"], ma = { class: "pz-grid2" }, ca = { class: "field-label" }, ba = { class: "field-label" }, ya = { class: "field-label" }, fa = { class: "field-label" }, ga = ["disabled"], za = { class: "pz-m0" }, ka = {
  key: 0,
  class: "pz-fieldset"
}, $a = { class: "pz-radio" }, _a = { class: "pz-radio" }, wa = {
  key: 1,
  class: "field-label"
}, ha = { class: "field-label" }, Ca = ["disabled"], Va = {
  __name: "Availability",
  setup(x) {
    const $ = ae(), g = L(null), _ = L([]), i = L(re(/* @__PURE__ */ new Date())), t = L(null), b = L(!1), v = L({}), u = L(null);
    async function d() {
      try {
        const p = await R.get("availability-get");
        g.value = p.rules, _.value = p.closures, await a(i.value);
      } catch (p) {
        $.toast(p.message);
      }
    }
    ve(d);
    async function a(p) {
      i.value = p, t.value = await R.get("day-get", { date: p });
    }
    const s = T(() => i.value.slice(0, 7)), U = T(() => {
      var n;
      const p = ((n = t.value) == null ? void 0 : n.month) || [];
      return p.length ? [...Array.from({ length: p[0].weekday - 1 }, () => null), ...p] : [];
    });
    async function I(p) {
      await a(`${De(s.value, p)}-01`);
    }
    const j = T(() => {
      var p;
      return (p = t.value) == null ? void 0 : p.day;
    }), M = (p, n, F) => F.length === 2 ? n === 0 ? "Pranzo" : "Cena" : `${p.from}–${p.to}`;
    async function r(p) {
      b.value = !0;
      try {
        t.value = await R.post("day-toggle", { date: i.value, time: p.time }), $.toast(p.off ? `Le ${p.time} di nuovo prenotabili.` : `Le ${p.time} disattivate solo ${de(i.value)}.`);
      } catch (n) {
        $.toast(n.message);
      } finally {
        b.value = !1;
      }
    }
    const f = T(() => {
      var F;
      const p = ((F = j.value) == null ? void 0 : F.affected_off) || [], n = "off:" + i.value + ":" + p.map((H) => H.id).join(",");
      return !p.length || v.value[n] ? null : { key: n, list: p, people: p.reduce((H, te) => H + te.people, 0) };
    }), C = T(() => {
      const p = j.value;
      return !p || p.open ? "" : p.reason === "rest" ? `${Ae[p.weekday - 1]} è giorno di riposo. Lo cambi in «Orari della settimana».` : p.reason === "closure" ? `Questo giorno è nella chiusura «${p.closure.note || p.closure.message || "senza nome"}». La cambi in «Chiusure».` : "Hai chiuso questo giorno." + (p.message ? ` Sul sito: «${p.message}».` : "");
    });
    function D() {
      u.value = { kind: "closeDay", cancel: !0, message: "", reason: "" };
    }
    async function z() {
      const p = u.value;
      b.value = !0;
      try {
        const n = await R.post("day-close", { date: i.value, message: p.message, cancel: p.cancel && t.value.booked > 0, reason: p.reason });
        t.value = n, u.value = null, $.toast(`${de(i.value)} chiuso.` + (n.cancelled ? ` ${J(n.cancelled, "prenotazione annullata", "prenotazioni annullate")}.` : ""));
      } catch (n) {
        $.toast(n.message);
      } finally {
        b.value = !1;
      }
    }
    async function y() {
      try {
        t.value = await R.post("day-reopen", { date: i.value }), $.toast(`${de(i.value)} di nuovo aperto.`);
      } catch (p) {
        $.toast(p.message);
      }
    }
    const X = T(
      () => Ae.map((p, n) => {
        var te, oe;
        const F = ((oe = (te = g.value) == null ? void 0 : te.week) == null ? void 0 : oe[String(n + 1)]) || [], H = F.reduce((Q, m) => Q + se(m[0], m[1]).length, 0);
        return { key: String(n + 1), name: p, bands: F, label: F.length ? F.map((Q) => `${Q[0]}–${Q[1]}`).join(" · ") : "Chiuso", count: H };
      })
    );
    function se(p, n) {
      var oe;
      const F = Number(((oe = g.value) == null ? void 0 : oe.cadence) || 30), H = (Q) => /^\d{2}:\d{2}$/.test(Q || "") ? Number(Q.slice(0, 2)) * 60 + Number(Q.slice(3)) : NaN, te = [];
      for (let Q = H(p); Q <= H(n) && te.length < 96; Q += F) te.push(`${String(Math.floor(Q / 60)).padStart(2, "0")}:${String(Q % 60).padStart(2, "0")}`);
      return te;
    }
    function ie(p) {
      u.value = { kind: "week", day: p.key, name: p.name, open: p.bands.length > 0, bands: (p.bands.length ? p.bands : [["19:00", "22:00"]]).map((n) => [...n]) };
    }
    const ze = T(() => {
      const p = u.value;
      if ((p == null ? void 0 : p.kind) !== "week" || !p.open) return "";
      const n = p.bands.flatMap((F) => se(F[0], F[1]));
      return n.length ? `${J(n.length, "orario", "orari")}: ${n.join(", ")}` : "Nessun orario: controlla primo e ultimo arrivo.";
    });
    async function fe(p, n) {
      b.value = !0;
      try {
        g.value = (await R.post("availability-update", { rules: p })).rules, u.value = null, $.toast(n), await a(i.value);
      } catch (F) {
        $.toast(F.message);
      } finally {
        b.value = !1;
      }
    }
    function ke() {
      const p = u.value;
      fe({ week: { [p.day]: p.open ? p.bands : [] } }, `Orari di ${p.name.toLowerCase()} salvati. Valgono per le nuove prenotazioni.`);
    }
    const $e = [
      { key: "cadence", label: "Un orario ogni", unit: "minuti", value: (p) => `${p.cadence} minuti`, hint: "Gli orari di arrivo: ogni mezz'ora o ogni ora.", choices: [30, 60] },
      { key: "capacity", label: "Posti per orario", unit: "persone", value: (p) => `${p.capacity} persone`, hint: "Quante persone possono arrivare nello stesso orario." },
      { key: "people", label: "Persone per prenotazione", value: (p) => `da ${p.min_people} a ${p.max_people}`, hint: "Il cliente sceglie in questo intervallo. Per gruppi più grandi ti chiama." },
      { key: "notice_hours", label: "Preavviso minimo", unit: "ore prima", value: (p) => `${p.notice_hours} ore`, hint: "Entro questo tempo dall'orario non si prenota più online." },
      { key: "horizon_days", label: "Prenotabile fino a", unit: "giorni in avanti", value: (p) => `${p.horizon_days} giorni in avanti`, hint: "Oltre, i giorni nel calendario del sito sono chiusi." },
      { key: "cancel_hours", label: "Annullamento online fino a", unit: "ore prima", value: (p) => p.cancel_hours ? `${p.cancel_hours} ore prima` : "fino all'orario", hint: "Dopo, la pagina del link invita a telefonare. 0 = fino all'orario." }
    ];
    function O(p) {
      const n = g.value;
      u.value = { kind: "rule", rule: p, num: p.key === "people" ? null : n[p.key], min: n.min_people, max: n.max_people };
    }
    function h() {
      const p = u.value, n = p.rule.key === "people" ? { min_people: Number(p.min), max_people: Number(p.max) } : { [p.rule.key]: Number(p.num) };
      fe(n, `${p.rule.label}: salvato.`);
    }
    function Y(p) {
      u.value = p ? { kind: "closure", id: p.id, from: p.from, to: p.to === p.from ? "" : p.to, note: p.note, message: p.message } : { kind: "closure", id: null, from: i.value, to: "", note: "", message: "" };
    }
    async function q() {
      var n, F;
      const p = u.value;
      b.value = !0;
      try {
        const H = await R.post("closures-save", { id: p.id, from: p.from, to: p.to, note: p.note, message: p.message });
        _.value = H.closures, u.value = null, $.toast("Chiusura salvata." + ((F = (n = H.closure) == null ? void 0 : n.affected) != null && F.length ? ` Ci sono ${J(H.closure.affected.length, "prenotazione", "prenotazioni")} in questi giorni.` : "")), await a(i.value);
      } catch (H) {
        $.toast(H.message);
      } finally {
        b.value = !1;
      }
    }
    async function ne() {
      const p = u.value;
      if (await $.confirm({ title: "Eliminare questa chiusura?", text: "I giorni tornano prenotabili sul sito secondo gli orari della settimana.", confirmLabel: "Elimina chiusura" }))
        try {
          _.value = (await R.post("closures-delete", { id: p.id })).closures, u.value = null, $.toast("Chiusura eliminata."), await a(i.value);
        } catch (F) {
          $.toast(F.message);
        }
    }
    function ue(p, n = "") {
      u.value = { kind: "cancel", list: p, reason: n };
    }
    async function _e(p) {
      u.value = null, $.toast(p), await d();
    }
    return (p, n) => {
      var F, H, te, oe, Q;
      return l(), o("div", vn, [
        n[53] || (n[53] = e("h2", { class: "pz-section" }, "Orari di un giorno", -1)),
        t.value ? (l(), o("section", mn, [
          e("div", cn, [
            e("div", bn, [
              e("button", {
                type: "button",
                class: "pz-icon-btn",
                "aria-label": "Mese precedente",
                onClick: n[0] || (n[0] = (m) => I(-1))
              }, [
                B(V(W), { name: "back" })
              ]),
              e("span", yn, c(V(Ve)(s.value)), 1),
              e("button", {
                type: "button",
                class: "pz-icon-btn pz-flip",
                "aria-label": "Mese successivo",
                onClick: n[1] || (n[1] = (m) => I(1))
              }, [
                B(V(W), { name: "back" })
              ])
            ]),
            e("div", fn, [
              (l(!0), o(S, null, E(V(qe), (m) => (l(), o("span", {
                key: m,
                class: "pz-mini-wd",
                "aria-hidden": "true"
              }, c(m.slice(0, 1)), 1))), 128)),
              (l(!0), o(S, null, E(U.value, (m, le) => (l(), o(S, { key: le }, [
                m ? (l(), o("button", {
                  key: 1,
                  type: "button",
                  class: Z(["pz-mini-day", { "is-closed": m.reason, "has-off": m.has_off, "is-today": m.date === V(re)(/* @__PURE__ */ new Date()) }]),
                  "aria-pressed": m.date === i.value ? "true" : "false",
                  "aria-label": `${m.day}${m.label ? ", " + m.label : ""}${m.has_off ? ", con orari disattivati" : ""}`,
                  onClick: (K) => a(m.date)
                }, c(m.day), 11, zn)) : (l(), o("span", gn))
              ], 64))), 128))
            ])
          ]),
          e("div", kn, [
            e("div", $n, [
              e("h3", _n, c(j.value.label.charAt(0).toUpperCase() + j.value.label.slice(1)), 1),
              j.value.open ? (l(), o("button", {
                key: 0,
                type: "button",
                class: "btn pz-ghost pz-muted-btn",
                onClick: D
              }, "Chiudi tutto il giorno")) : j.value.reason === "manual" ? (l(), o("button", {
                key: 1,
                type: "button",
                class: "btn btn-white",
                onClick: y
              }, "Riapri il giorno")) : w("", !0)
            ]),
            j.value.open ? (l(), o(S, { key: 0 }, [
              n[28] || (n[28] = e("p", { class: "muted pz-small pz-m0" }, "Tocca un orario per disattivarlo solo in questo giorno.", -1)),
              (l(!0), o(S, null, E(j.value.bands, (m, le) => (l(), o("div", {
                key: m.from,
                class: "pz-band"
              }, [
                e("span", wn, c(M(m, le, j.value.bands)), 1),
                e("div", hn, [
                  (l(!0), o(S, null, E(m.slots, (K) => (l(), o("button", {
                    key: K.time,
                    type: "button",
                    class: Z(["pz-slot", { "is-off": K.off, "is-busy": K.booked }]),
                    "aria-pressed": K.off ? "true" : "false",
                    "aria-label": `${K.time}, ${K.off ? "disattivato" : K.booked ? K.booked + " persone" : "libero"}`,
                    disabled: b.value,
                    onClick: (Ho) => r(K)
                  }, [
                    e("span", Vn, c(K.time), 1),
                    e("span", Un, c(K.off ? "Disattivato" : K.booked ? `${K.booked} persone` : "Libero"), 1)
                  ], 10, Cn))), 128))
                ])
              ]))), 128)),
              f.value ? (l(), o("div", Sn, [
                e("span", An, "Negli orari che hai disattivato ci sono già " + c(V(J)(f.value.people, "persona prenotata", "persone prenotate")) + ".", 1),
                e("button", {
                  type: "button",
                  class: "btn btn-primary btn-small",
                  onClick: n[2] || (n[2] = (m) => ue(f.value.list))
                }, "Annulla e avvisa i clienti"),
                e("button", {
                  type: "button",
                  class: "btn btn-white btn-small",
                  onClick: n[3] || (n[3] = (m) => v.value[f.value.key] = !0)
                }, "Lasciale")
              ])) : w("", !0)
            ], 64)) : (l(), o("p", xn, c(C.value), 1))
          ])
        ])) : w("", !0),
        n[54] || (n[54] = e("h2", { class: "pz-section" }, "Orari della settimana", -1)),
        g.value ? (l(), o("section", Ln, [
          (l(!0), o(S, null, E(X.value, (m) => (l(), o("div", {
            key: m.key,
            class: "pz-setrow"
          }, [
            e("span", {
              class: Z(["pz-strong pz-w-day", { "is-muted": !m.bands.length }])
            }, c(m.name), 3),
            e("span", {
              class: Z(["mono pz-grow pz-small", { "is-muted": !m.bands.length }])
            }, c(m.label), 3),
            m.count ? (l(), o("span", Mn, c(V(J)(m.count, "orario", "orari")), 1)) : w("", !0),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": `Modifica ${m.name}`,
              onClick: (le) => ie(m)
            }, "Modifica", 8, Nn)
          ]))), 128)),
          e("p", qn, "Un orario ogni " + c(g.value.cadence) + " minuti, " + c(g.value.capacity) + " posti ciascuno. Le modifiche non toccano le prenotazioni già fatte.", 1)
        ])) : w("", !0),
        n[55] || (n[55] = e("h2", { class: "pz-section" }, "Regole", -1)),
        g.value ? (l(), o("section", Dn, [
          (l(), o(S, null, E($e, (m) => e("div", {
            key: m.key,
            class: "pz-setrow"
          }, [
            e("span", In, c(m.label), 1),
            e("span", jn, c(m.value(g.value)), 1),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": `Modifica ${m.label}`,
              onClick: (le) => O(m)
            }, "Modifica", 8, Tn)
          ])), 64))
        ])) : w("", !0),
        e("div", En, [
          n[30] || (n[30] = e("h2", { class: "pz-section pz-grow" }, "Chiusure", -1)),
          e("button", {
            type: "button",
            class: "btn btn-primary",
            onClick: n[4] || (n[4] = (m) => Y(null))
          }, [
            B(V(W), { name: "plus" }),
            n[29] || (n[29] = k("Nuova chiusura", -1))
          ])
        ]),
        e("section", Rn, [
          _.value.length ? w("", !0) : (l(), o("p", Pn, "Nessuna chiusura. Aggiungi ferie e festività: in quei giorni il sito non accetta prenotazioni.")),
          (l(!0), o(S, null, E(_.value, (m) => (l(), o("div", {
            key: m.id,
            class: "pz-setrow pz-wrap"
          }, [
            e("div", On, [
              e("div", Fn, c(m.label), 1),
              e("div", Bn, c(m.note ? m.note + " · " : "") + c(m.message ? `Sul sito: «${m.message}»` : "Nessun messaggio sul sito"), 1)
            ]),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              onClick: (le) => Y(m)
            }, "Modifica", 8, Gn),
            m.affected.length && !v.value["cl:" + m.id + ":" + m.affected.length] ? (l(), o("div", Kn, [
              e("span", Yn, "Ci sono " + c(V(J)(m.affected.length, "prenotazione", "prenotazioni")) + " in questi giorni.", 1),
              e("button", {
                type: "button",
                class: "btn btn-primary btn-small",
                onClick: (le) => ue(m.affected, m.message)
              }, "Annulla e avvisa i clienti", 8, Wn),
              e("button", {
                type: "button",
                class: "btn btn-white btn-small",
                onClick: (le) => v.value["cl:" + m.id + ":" + m.affected.length] = !0
              }, "Lasciale", 8, Hn)
            ])) : w("", !0)
          ]))), 128))
        ]),
        ((F = u.value) == null ? void 0 : F.kind) === "week" ? (l(), G(ee, {
          key: 3,
          title: `Orari di ${u.value.name.toLowerCase()}`,
          onClose: n[8] || (n[8] = (m) => u.value = null)
        }, {
          foot: P(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: n[7] || (n[7] = (m) => u.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: b.value,
              onClick: ke
            }, "Salva gli orari", 8, la)
          ]),
          default: P(() => [
            B(V(he), {
              modelValue: u.value.open,
              "onUpdate:modelValue": n[5] || (n[5] = (m) => u.value.open = m),
              label: "Aperto",
              text: u.value.open ? "Aperto" : "Chiuso tutto il giorno"
            }, null, 8, ["modelValue", "text"]),
            u.value.open ? (l(), o(S, { key: 0 }, [
              (l(!0), o(S, null, E(u.value.bands, (m, le) => (l(), o("div", {
                key: le,
                class: "pz-band-edit"
              }, [
                e("label", Qn, [
                  n[31] || (n[31] = k("Primo arrivo", -1)),
                  A(e("input", {
                    "onUpdate:modelValue": (K) => m[0] = K,
                    class: "input mono",
                    type: "time",
                    step: "1800"
                  }, null, 8, Xn), [
                    [N, m[0]]
                  ])
                ]),
                e("label", Jn, [
                  n[32] || (n[32] = k("Ultimo arrivo", -1)),
                  A(e("input", {
                    "onUpdate:modelValue": (K) => m[1] = K,
                    class: "input mono",
                    type: "time",
                    step: "1800"
                  }, null, 8, Zn), [
                    [N, m[1]]
                  ])
                ]),
                e("button", {
                  type: "button",
                  class: "pz-icon-btn",
                  "aria-label": "Togli questa fascia",
                  disabled: u.value.bands.length === 1,
                  onClick: (K) => u.value.bands.splice(le, 1)
                }, [
                  B(V(W), { name: "trash" })
                ], 8, ea)
              ]))), 128)),
              e("button", {
                type: "button",
                class: "btn btn-white btn-small pz-dashed",
                onClick: n[6] || (n[6] = (m) => u.value.bands.push(["19:00", "22:00"]))
              }, [
                B(V(W), { name: "plus" }),
                n[33] || (n[33] = k("Aggiungi fascia", -1))
              ]),
              e("p", ta, c(ze.value), 1)
            ], 64)) : w("", !0),
            n[34] || (n[34] = e("p", { class: "muted pz-small pz-m0" }, "Le modifiche valgono per le nuove prenotazioni.", -1))
          ]),
          _: 1
        }, 8, ["title"])) : w("", !0),
        ((H = u.value) == null ? void 0 : H.kind) === "rule" ? (l(), G(ee, {
          key: 4,
          title: u.value.rule.label,
          width: "440px",
          onClose: n[14] || (n[14] = (m) => u.value = null)
        }, {
          foot: P(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: n[13] || (n[13] = (m) => u.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: b.value,
              onClick: h
            }, "Salva", 8, va)
          ]),
          default: P(() => [
            u.value.rule.key === "people" ? (l(), o("div", na, [
              e("label", aa, [
                n[35] || (n[35] = k("Minimo", -1)),
                A(e("input", {
                  "onUpdate:modelValue": n[9] || (n[9] = (m) => u.value.min = m),
                  class: "input",
                  type: "number",
                  min: "1"
                }, null, 512), [
                  [N, u.value.min]
                ])
              ]),
              e("label", oa, [
                n[36] || (n[36] = k("Massimo", -1)),
                A(e("input", {
                  "onUpdate:modelValue": n[10] || (n[10] = (m) => u.value.max = m),
                  class: "input",
                  type: "number",
                  min: "1"
                }, null, 512), [
                  [N, u.value.max]
                ])
              ])
            ])) : u.value.rule.choices ? (l(), o("label", sa, [
              k(c(u.value.rule.label) + " ", 1),
              A(e("select", {
                "onUpdate:modelValue": n[11] || (n[11] = (m) => u.value.num = m),
                class: "input"
              }, [
                (l(!0), o(S, null, E(u.value.rule.choices, (m) => (l(), o("option", {
                  key: m,
                  value: m
                }, c(m) + " minuti", 9, ia))), 128))
              ], 512), [
                [ge, u.value.num]
              ])
            ])) : (l(), o("label", ua, [
              k(c(u.value.rule.label) + " ", 1),
              e("span", ra, [
                A(e("input", {
                  "onUpdate:modelValue": n[12] || (n[12] = (m) => u.value.num = m),
                  class: "input pz-num",
                  type: "number",
                  min: "0"
                }, null, 512), [
                  [N, u.value.num]
                ]),
                e("span", da, c(u.value.rule.unit), 1)
              ])
            ])),
            e("p", pa, c(u.value.rule.hint), 1)
          ]),
          _: 1
        }, 8, ["title"])) : w("", !0),
        ((te = u.value) == null ? void 0 : te.kind) === "closure" ? (l(), G(ee, {
          key: 5,
          title: u.value.id === null ? "Nuova chiusura" : "Modifica chiusura",
          onClose: n[20] || (n[20] = (m) => u.value = null)
        }, {
          foot: P(() => [
            u.value.id !== null ? (l(), o("button", {
              key: 0,
              type: "button",
              class: "btn pz-ghost pz-danger",
              onClick: ne
            }, "Elimina chiusura")) : w("", !0),
            n[44] || (n[44] = e("span", { class: "pz-spacer" }, null, -1)),
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: n[19] || (n[19] = (m) => u.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: b.value || !u.value.from,
              onClick: q
            }, "Salva chiusura", 8, ga)
          ]),
          default: P(() => [
            e("div", ma, [
              e("label", ca, [
                n[37] || (n[37] = k("Dal", -1)),
                A(e("input", {
                  "onUpdate:modelValue": n[15] || (n[15] = (m) => u.value.from = m),
                  class: "input",
                  type: "date"
                }, null, 512), [
                  [N, u.value.from]
                ])
              ]),
              e("label", ba, [
                n[38] || (n[38] = k("Al ", -1)),
                n[39] || (n[39] = e("span", { class: "muted" }, "Vuoto per un giorno solo", -1)),
                A(e("input", {
                  "onUpdate:modelValue": n[16] || (n[16] = (m) => u.value.to = m),
                  class: "input",
                  type: "date"
                }, null, 512), [
                  [N, u.value.to]
                ])
              ])
            ]),
            e("label", ya, [
              n[40] || (n[40] = k("Motivo ", -1)),
              n[41] || (n[41] = e("span", { class: "muted" }, "Lo vedi solo tu", -1)),
              A(e("input", {
                "onUpdate:modelValue": n[17] || (n[17] = (m) => u.value.note = m),
                class: "input",
                placeholder: "Per esempio: ferie di Natale"
              }, null, 512), [
                [N, u.value.note]
              ])
            ]),
            e("label", fa, [
              n[42] || (n[42] = k("Messaggio sul sito ", -1)),
              n[43] || (n[43] = e("span", { class: "muted" }, "Facoltativo. Compare nel calendario del modulo.", -1)),
              A(e("input", {
                "onUpdate:modelValue": n[18] || (n[18] = (m) => u.value.message = m),
                class: "input"
              }, null, 512), [
                [N, u.value.message]
              ])
            ])
          ]),
          _: 1
        }, 8, ["title"])) : w("", !0),
        ((oe = u.value) == null ? void 0 : oe.kind) === "closeDay" ? (l(), G(ee, {
          key: 6,
          title: `Chiudere ${V(de)(i.value)}?`,
          alert: "",
          width: "480px",
          onClose: n[26] || (n[26] = (m) => u.value = null)
        }, {
          foot: P(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: n[25] || (n[25] = (m) => u.value = null)
            }, "Lascia aperto"),
            e("button", {
              type: "button",
              class: "btn btn-danger",
              disabled: b.value,
              onClick: z
            }, "Chiudi il giorno", 8, Ca)
          ]),
          default: P(() => [
            e("p", za, [
              n[45] || (n[45] = k(" Il sito non accetta più prenotazioni per questo giorno. ", -1)),
              t.value.booked ? (l(), o(S, { key: 0 }, [
                k("Ci sono già " + c(V(J)(t.value.booked, "persona prenotata", "persone prenotate")) + ".", 1)
              ], 64)) : w("", !0)
            ]),
            t.value.booked ? (l(), o("fieldset", ka, [
              n[48] || (n[48] = e("legend", { class: "pz-strong" }, "E le prenotazioni di quel giorno?", -1)),
              e("label", $a, [
                A(e("input", {
                  "onUpdate:modelValue": n[21] || (n[21] = (m) => u.value.cancel = m),
                  type: "radio",
                  value: !0,
                  name: "pz-cd"
                }, null, 512), [
                  [me, u.value.cancel]
                ]),
                n[46] || (n[46] = k("Annullale e scrivi ai clienti", -1))
              ]),
              e("label", _a, [
                A(e("input", {
                  "onUpdate:modelValue": n[22] || (n[22] = (m) => u.value.cancel = m),
                  type: "radio",
                  value: !1,
                  name: "pz-cd"
                }, null, 512), [
                  [me, u.value.cancel]
                ]),
                n[47] || (n[47] = k("Lasciale, li avviso io", -1))
              ])
            ])) : w("", !0),
            t.value.booked && u.value.cancel ? (l(), o("label", wa, [
              n[49] || (n[49] = k("Motivo nell'email ", -1)),
              n[50] || (n[50] = e("span", { class: "muted" }, "Facoltativo", -1)),
              A(e("input", {
                "onUpdate:modelValue": n[23] || (n[23] = (m) => u.value.reason = m),
                class: "input"
              }, null, 512), [
                [N, u.value.reason]
              ])
            ])) : w("", !0),
            e("label", ha, [
              n[51] || (n[51] = k("Messaggio sul sito ", -1)),
              n[52] || (n[52] = e("span", { class: "muted" }, "Facoltativo", -1)),
              A(e("input", {
                "onUpdate:modelValue": n[24] || (n[24] = (m) => u.value.message = m),
                class: "input",
                placeholder: "Per esempio: chiusi per un evento privato"
              }, null, 512), [
                [N, u.value.message]
              ])
            ])
          ]),
          _: 1
        }, 8, ["title"])) : w("", !0),
        ((Q = u.value) == null ? void 0 : Q.kind) === "cancel" ? (l(), G(pn, {
          key: 7,
          list: u.value.list,
          reason: u.value.reason,
          onClose: n[27] || (n[27] = (m) => u.value = null),
          onDone: _e
        }, null, 8, ["list", "reason"])) : w("", !0)
      ]);
    };
  }
}, Ua = { class: "pz-body" }, Sa = {
  key: 0,
  class: "pz-email"
}, Aa = {
  class: "pz-tpl-list",
  "aria-label": "Modelli"
}, xa = ["aria-current", "onClick"], La = { class: "pz-strong" }, Ma = { class: "muted pz-small" }, Na = { class: "pz-card pz-tpl-edit" }, qa = { class: "pz-row-btns" }, Da = { class: "pz-h3 pz-grow" }, Ia = {
  key: 0,
  class: "seg",
  role: "group",
  "aria-label": "Lingua"
}, ja = ["aria-pressed", "onClick"], Ta = {
  key: 1,
  class: "muted pz-small"
}, Ea = { class: "field-label" }, Ra = { class: "pz-body-field" }, Pa = { class: "pz-row-btns" }, Oa = ["aria-expanded"], Fa = {
  key: 0,
  class: "pz-menu",
  role: "menu"
}, Ba = ["onClick"], Ga = { class: "pz-ph" }, Ka = { class: "muted pz-small" }, Ya = { class: "pz-tpl-foot" }, Wa = ["disabled"], Ha = {
  key: 1,
  class: "muted"
}, Qa = { class: "pz-mail" }, Xa = { class: "pz-mail-head" }, Ja = ["innerHTML"], Za = { class: "field-label" }, eo = { class: "muted pz-m0" }, to = ["disabled"], lo = {
  __name: "Emails",
  setup(x) {
    const $ = ae(), g = [
      { key: "confirm", name: "Conferma", to: "Al cliente" },
      { key: "received", name: "Richiesta ricevuta", to: "Al cliente, solo su approvazione" },
      { key: "rejected", name: "Rifiutata", to: "Al cliente" },
      { key: "cancelled", name: "Annullata", to: "Al cliente" },
      { key: "admin", name: "Nuova prenotazione", to: "A te" }
    ], _ = { it: "Italiano", en: "English" }, i = L(null), t = L("confirm"), b = L("it"), v = L({ subject: "", body: "" }), u = L(0), d = L(!1), a = L("body"), s = L(null), U = L(null), I = L(null), j = L(""), M = L(!1), r = T(() => g.find((O) => O.key === t.value)), f = T(() => t.value === "admin" ? ["it"] : ["it", "en"]), C = T(() => {
      var O, h, Y;
      return (Y = (h = (O = i.value) == null ? void 0 : O.templates) == null ? void 0 : h[t.value]) == null ? void 0 : Y[b.value];
    }), D = T(() => C.value && (v.value.subject !== C.value.subject || v.value.body !== C.value.body)), z = T(() => {
      var h;
      const O = ((h = i.value) == null ? void 0 : h.placeholders) || {};
      return Object.keys(O).filter((Y) => Y !== "motivo" || t.value === "rejected" || t.value === "cancelled").map((Y) => ({ key: Y, example: Y === "link_gestione" ? "link per annullare" : O[Y] }));
    });
    function y() {
      C.value && (v.value = { subject: C.value.subject, body: C.value.body }, u.value++);
    }
    ve(async () => {
      try {
        i.value = await R.get("emails-get"), j.value = i.value.notify_email || "", y();
      } catch (O) {
        $.toast(O.message);
      }
    });
    async function X(O) {
      D.value && !await $.confirm({ title: "Lasciare le modifiche?", text: "Le modifiche a questo modello non sono salvate.", confirmLabel: "Lascia le modifiche" }) || (t.value = O, f.value.includes(b.value) || (b.value = "it"), d.value = !1, y());
    }
    async function se(O) {
      O !== b.value && (D.value && !await $.confirm({ title: "Lasciare le modifiche?", text: "Le modifiche in questa lingua non sono salvate.", confirmLabel: "Lascia le modifiche" }) || (b.value = O, y()));
    }
    pe(t, () => d.value = !1);
    function ie(O) {
      var q;
      const h = `{{${O}}}`;
      if (d.value = !1, a.value === "subject" && s.value) {
        const ne = s.value, ue = ne.selectionStart ?? v.value.subject.length, _e = ne.selectionEnd ?? ue;
        v.value.subject = v.value.subject.slice(0, ue) + h + v.value.subject.slice(_e), requestAnimationFrame(() => {
          ne.focus(), ne.setSelectionRange(ue + h.length, ue + h.length);
        });
        return;
      }
      const Y = (q = window.tinymce) == null ? void 0 : q.get("pz-email-body");
      Y ? (Y.focus(), Y.insertContent(h)) : v.value.body += h;
    }
    async function ze() {
      M.value = !0;
      try {
        i.value = await R.post("emails-save", { type: t.value, lang: b.value, ...v.value }), y(), $.toast(`Modello «${r.value.name}» salvato.`);
      } catch (O) {
        $.toast(O.message);
      } finally {
        M.value = !1;
      }
    }
    async function fe() {
      if (await $.confirm({ title: "Ripristinare il testo predefinito?", text: `Il modello «${r.value.name}» in ${_[b.value].toLowerCase()} torna quello di partenza.`, confirmLabel: "Ripristina" }))
        try {
          i.value = await R.post("emails-reset", { type: t.value, lang: b.value }), y(), $.toast("Testo predefinito ripristinato.");
        } catch (h) {
          $.toast(h.message);
        }
    }
    async function ke() {
      d.value = !1;
      try {
        I.value = await R.post("emails-preview", { type: t.value, lang: b.value, ...v.value }), U.value = "preview";
      } catch (O) {
        $.toast(O.message);
      }
    }
    async function $e() {
      M.value = !0;
      try {
        await R.post("emails-test", { type: t.value, lang: b.value, to: j.value, ...v.value }), U.value = null, $.toast(`Email di prova inviata a ${j.value}.`);
      } catch (O) {
        $.toast(O.message);
      } finally {
        M.value = !1;
      }
    }
    return (O, h) => {
      var Y;
      return l(), o("div", Ua, [
        i.value ? (l(), o("div", Sa, [
          e("nav", Aa, [
            (l(), o(S, null, E(g, (q) => e("button", {
              key: q.key,
              type: "button",
              class: "pz-tpl",
              "aria-current": q.key === t.value ? "true" : void 0,
              onClick: (ne) => X(q.key)
            }, [
              e("span", La, c(q.name), 1),
              e("span", Ma, c(q.to), 1)
            ], 8, xa)), 64))
          ]),
          e("section", Na, [
            e("div", qa, [
              e("h2", Da, c(r.value.name), 1),
              f.value.length > 1 ? (l(), o("div", Ia, [
                (l(!0), o(S, null, E(f.value, (q) => (l(), o("button", {
                  key: q,
                  type: "button",
                  "aria-pressed": q === b.value ? "true" : "false",
                  onClick: (ne) => se(q)
                }, c(_[q]), 9, ja))), 128))
              ])) : (l(), o("span", Ta, "Solo italiano"))
            ]),
            e("label", Ea, [
              h[12] || (h[12] = k("Oggetto", -1)),
              A(e("input", {
                ref_key: "subjectEl",
                ref: s,
                "onUpdate:modelValue": h[0] || (h[0] = (q) => v.value.subject = q),
                class: "input",
                onFocus: h[1] || (h[1] = (q) => a.value = "subject")
              }, null, 544), [
                [N, v.value.subject]
              ])
            ]),
            e("div", Ra, [
              e("div", Pa, [
                h[13] || (h[13] = e("span", { class: "pz-strong pz-small pz-grow" }, "Testo", -1)),
                e("button", {
                  type: "button",
                  class: "btn pz-ghost btn-small",
                  "aria-expanded": d.value ? "true" : "false",
                  onClick: h[2] || (h[2] = (q) => d.value = !d.value)
                }, "Inserisci un segnaposto", 8, Oa)
              ]),
              d.value ? (l(), o("div", Fa, [
                (l(!0), o(S, null, E(z.value, (q) => (l(), o("button", {
                  key: q.key,
                  type: "button",
                  role: "menuitem",
                  class: "pz-menu-item",
                  onClick: (ne) => ie(q.key)
                }, [
                  e("span", Ga, c(q.key), 1),
                  e("span", Ka, c(q.example), 1)
                ], 8, Ba))), 128))
              ])) : w("", !0),
              e("div", {
                onFocusin: h[4] || (h[4] = (q) => a.value = "body")
              }, [
                (l(), G(V(Ne), {
                  id: "pz-email-body",
                  key: u.value,
                  modelValue: v.value.body,
                  "onUpdate:modelValue": h[3] || (h[3] = (q) => v.value.body = q),
                  label: "Testo dell'email"
                }, null, 8, ["modelValue"]))
              ], 32),
              h[14] || (h[14] = e("p", { class: "muted pz-small pz-m0" }, [
                k("I segnaposto fra doppie graffe, come "),
                e("span", { class: "pz-ph" }, "nome"),
                k(", diventano i dati della prenotazione. Con "),
                e("code", null, "{{#if motivo}}…{{/if}}"),
                k(" una frase compare solo se c'è il motivo.")
              ], -1))
            ]),
            e("div", Ya, [
              e("button", {
                type: "button",
                class: "btn pz-ghost",
                onClick: ke
              }, "Anteprima"),
              e("button", {
                type: "button",
                class: "btn pz-ghost",
                onClick: h[5] || (h[5] = (q) => U.value = "test")
              }, "Invia una prova"),
              h[15] || (h[15] = e("span", { class: "pz-spacer" }, null, -1)),
              (Y = C.value) != null && Y.custom ? (l(), o("button", {
                key: 0,
                type: "button",
                class: "btn pz-ghost pz-muted-btn",
                onClick: fe
              }, "Ripristina il testo predefinito")) : w("", !0),
              e("button", {
                type: "button",
                class: "btn btn-primary",
                disabled: M.value || !D.value,
                onClick: ze
              }, "Salva il modello", 8, Wa)
            ])
          ])
        ])) : (l(), o("p", Ha, "Carico…")),
        U.value === "preview" && I.value ? (l(), G(ee, {
          key: 2,
          title: `Anteprima · ${r.value.name}`,
          width: "640px",
          onClose: h[8] || (h[8] = (q) => U.value = null)
        }, {
          foot: P(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: h[6] || (h[6] = (q) => U.value = "test")
            }, "Invia una prova"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              onClick: h[7] || (h[7] = (q) => U.value = null)
            }, "Chiudi")
          ]),
          default: P(() => [
            h[18] || (h[18] = e("p", { class: "muted pz-m0" }, "Con una prenotazione di esempio. Così la vede il cliente.", -1)),
            e("div", Qa, [
              e("div", Xa, [
                e("span", null, [
                  h[16] || (h[16] = e("strong", null, "Da:", -1)),
                  k(" " + c(I.value.from), 1)
                ]),
                e("span", null, [
                  h[17] || (h[17] = e("strong", null, "Oggetto:", -1)),
                  k(" " + c(I.value.subject), 1)
                ])
              ]),
              e("div", {
                class: "pz-mail-body",
                innerHTML: I.value.html
              }, null, 8, Ja)
            ])
          ]),
          _: 1
        }, 8, ["title"])) : w("", !0),
        U.value === "test" ? (l(), G(ee, {
          key: 3,
          title: "Invia una prova",
          width: "440px",
          onClose: h[11] || (h[11] = (q) => U.value = null)
        }, {
          foot: P(() => [
            e("button", {
              type: "button",
              class: "btn btn-white",
              onClick: h[10] || (h[10] = (q) => U.value = null)
            }, "Annulla"),
            e("button", {
              type: "button",
              class: "btn btn-primary",
              disabled: M.value || !j.value,
              onClick: $e
            }, "Invia la prova", 8, to)
          ]),
          default: P(() => [
            e("label", Za, [
              h[19] || (h[19] = k("Invia a", -1)),
              A(e("input", {
                "onUpdate:modelValue": h[9] || (h[9] = (q) => j.value = q),
                class: "input",
                type: "email"
              }, null, 512), [
                [N, j.value]
              ])
            ]),
            e("p", eo, " Ricevi l'email «" + c(r.value.name) + "» in " + c(_[b.value].toLowerCase()) + ", con una prenotazione di esempio e il testo che vedi ora, anche se non l'hai salvato. Se non arriva entro qualche minuto, controlla lo spam: alcuni hosting non consegnano bene la posta. ", 1)
          ]),
          _: 1
        })) : w("", !0)
      ]);
    };
  }
}, no = { class: "pz-body pz-narrow" }, ao = {
  key: 0,
  class: "pz-alert pz-alert-warn"
}, oo = { class: "pz-grow" }, so = { class: "pz-card" }, io = {
  class: "pz-modes",
  role: "radiogroup",
  "aria-label": "Conferma delle prenotazioni"
}, uo = ["aria-checked"], ro = ["aria-checked"], po = { class: "pz-card pz-rows" }, vo = { class: "pz-grow" }, mo = { class: "pz-value" }, co = ["aria-label", "onClick"], bo = { class: "pz-section-head" }, yo = { class: "pz-card pz-rows" }, fo = { class: "pz-card pz-rows" }, go = { class: "pz-setrow" }, zo = { class: "pz-value" }, ko = {
  key: 1,
  class: "muted"
}, $o = { class: "field-label" }, _o = { class: "field-label" }, wo = { class: "field-label" }, ho = ["placeholder"], Co = { class: "field-label" }, Vo = { class: "field-label" }, Uo = {
  key: 0,
  class: "field-label"
}, So = {
  class: "seg pz-self-start",
  role: "group",
  "aria-label": "Lingua"
}, Ao = ["aria-pressed", "onClick"], xo = { class: "field-label" }, Lo = { class: "field-label" }, Mo = { class: "muted pz-small pz-m0" }, No = { class: "field-label" }, qo = ["value"], Do = {
  class: "seg pz-self-start",
  role: "group",
  "aria-label": "Lingua"
}, Io = ["aria-pressed", "onClick"], jo = { class: "field-label" }, To = { class: "field-label" }, Eo = ["disabled"], Ro = {
  __name: "Settings",
  setup(x) {
    const $ = ae(), g = Fe(), _ = L(null), i = L(null), t = L(!1), b = { it: "Italiano", en: "English" };
    ve(async () => {
      try {
        _.value = await R.get("settings-get");
      } catch (M) {
        $.toast(M.message);
      }
    });
    const v = T(() => {
      var M;
      return ((M = _.value) == null ? void 0 : M.settings) || {};
    }), u = T(() => {
      var M;
      return Object.keys(((M = g.schema) == null ? void 0 : M.pages) || {}).filter((r) => r !== "404");
    }), d = T(() => {
      var M, r;
      return [
        { key: "name", label: "Nome dell’attività", value: v.value.business_name || "Da compilare" },
        { key: "phone", label: "Telefono", value: v.value.business_phone || "Da compilare" },
        { key: "sender", label: "Email inviate da", value: v.value.sender_email ? `${v.value.sender_name || v.value.business_name} · ${v.value.sender_email}` : "Indirizzo del sito" },
        { key: "notify", label: "Avvisami delle nuove prenotazioni", value: v.value.notify ? v.value.notify_email : "Spento" },
        { key: "notes", label: "Campo note nel modulo", value: v.value.notes_field ? "Attivo" : "Spento" },
        { key: "terms", label: "Condizioni da accettare", value: `Versione ${((r = (M = _.value) == null ? void 0 : M.terms) == null ? void 0 : r.version) || 1}` },
        { key: "page", label: "Pagina per annullare", value: v.value.manage_page ? `/${v.value.manage_page}` : "Da scegliere" }
      ];
    }), a = { name: "Nome dell’attività", phone: "Telefono dell’attività", sender: "Mittente delle email", notify: "Avvisi per te", notes: "Campo note", terms: "Condizioni da accettare", page: "Pagina per annullare", reasons: "Motivi di rifiuto", keep: "Conservazione dei dati" };
    function s(M) {
      const r = _.value;
      i.value = {
        key: M,
        settings: { ...r.settings },
        lang: "it",
        terms: { it: { ...r.terms.it }, en: { ...r.terms.en } },
        reasons: { it: (r.reasons.it || []).join(`
`), en: (r.reasons.en || []).join(`
`) },
        termsKey: 0
      };
    }
    async function U(M, r = "Impostazione salvata.") {
      t.value = !0;
      try {
        _.value = await R.post("settings-save", M), i.value = null, $.toast(r);
      } catch (f) {
        $.toast(f.message);
      } finally {
        t.value = !1;
      }
    }
    function I() {
      const M = i.value;
      return M.key === "terms" ? U({ terms: M.terms }, "Condizioni salvate. Le prenotazioni già fatte restano legate alla versione accettata.") : M.key === "reasons" ? U({ reasons: M.reasons }, "Motivi salvati.") : U({ settings: M.settings });
    }
    function j(M) {
      M !== v.value.mode && U({ settings: { mode: M } }, M === "auto" ? "Da ora le prenotazioni sono confermate subito." : "Da ora le nuove prenotazioni aspettano la tua approvazione.");
    }
    return (M, r) => (l(), o("div", no, [
      _.value ? (l(), o(S, { key: 0 }, [
        !v.value.manage_page || !v.value.business_name ? (l(), o("div", ao, [
          B(V(W), { name: "warning" }),
          e("span", oo, [
            v.value.manage_page ? w("", !0) : (l(), o(S, { key: 0 }, [
              k("Scegli la pagina per annullare: senza, le email non hanno il link per disdire. ")
            ], 64)),
            v.value.business_name ? w("", !0) : (l(), o(S, { key: 1 }, [
              k("Scrivi il nome dell'attività: compare nelle email.")
            ], 64))
          ])
        ])) : w("", !0),
        r[24] || (r[24] = e("h2", { class: "pz-section" }, "Come arrivano le prenotazioni", -1)),
        e("section", so, [
          e("div", io, [
            e("button", {
              type: "button",
              role: "radio",
              class: "pz-mode",
              "aria-checked": v.value.mode !== "manual" ? "true" : "false",
              onClick: r[0] || (r[0] = (f) => j("auto"))
            }, [...r[19] || (r[19] = [
              e("span", { class: "pz-strong" }, "Confermate subito", -1),
              e("span", { class: "muted pz-small" }, "Il cliente riceve la conferma appena prenota.", -1)
            ])], 8, uo),
            e("button", {
              type: "button",
              role: "radio",
              class: "pz-mode",
              "aria-checked": v.value.mode === "manual" ? "true" : "false",
              onClick: r[1] || (r[1] = (f) => j("manual"))
            }, [...r[20] || (r[20] = [
              e("span", { class: "pz-strong" }, "Le approvi tu", -1),
              e("span", { class: "muted pz-small" }, "Il cliente riceve «richiesta ricevuta», poi la tua risposta.", -1)
            ])], 8, ro)
          ])
        ]),
        r[25] || (r[25] = e("h2", { class: "pz-section" }, "Attività e modulo", -1)),
        e("section", po, [
          (l(!0), o(S, null, E(d.value, (f) => (l(), o("div", {
            key: f.key,
            class: "pz-setrow"
          }, [
            e("span", vo, c(f.label), 1),
            e("span", mo, c(f.value), 1),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": `Modifica ${f.label}`,
              onClick: (C) => s(f.key)
            }, "Modifica", 8, co)
          ]))), 128))
        ]),
        e("div", bo, [
          r[21] || (r[21] = e("div", { class: "pz-grow" }, [
            e("h2", { class: "pz-section" }, "Motivi di rifiuto"),
            e("p", { class: "muted pz-small pz-m0" }, "Li scegli quando rifiuti una richiesta. Finiscono nell'email al cliente.")
          ], -1)),
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: r[2] || (r[2] = (f) => s("reasons"))
          }, "Modifica i motivi")
        ]),
        e("section", yo, [
          (l(!0), o(S, null, E(_.value.reasons.it, (f) => (l(), o("div", {
            key: f,
            class: "pz-setrow"
          }, c(f), 1))), 128)),
          r[22] || (r[22] = e("div", { class: "pz-setrow muted" }, [
            k("Nessun motivo · Altro motivo… "),
            e("span", { class: "pz-small" }, "sempre disponibili")
          ], -1))
        ]),
        r[26] || (r[26] = e("h2", { class: "pz-section" }, "Dati dei clienti", -1)),
        e("section", fo, [
          e("div", go, [
            r[23] || (r[23] = e("span", { class: "pz-grow" }, [
              k("Anonimizza le prenotazioni dopo"),
              e("span", { class: "muted pz-small pz-block" }, "Nome, telefono, email e note vengono tolti; restano data e persone.")
            ], -1)),
            e("span", zo, c(v.value.retention_months) + " mesi", 1),
            e("button", {
              type: "button",
              class: "btn pz-ghost",
              "aria-label": "Modifica conservazione",
              onClick: r[3] || (r[3] = (f) => s("keep"))
            }, "Modifica")
          ])
        ])
      ], 64)) : (l(), o("p", ko, "Carico…")),
      i.value ? (l(), G(ee, {
        key: 2,
        title: a[i.value.key],
        width: i.value.key === "terms" ? "640px" : "480px",
        onClose: r[18] || (r[18] = (f) => i.value = null)
      }, {
        foot: P(() => [
          e("button", {
            type: "button",
            class: "btn btn-white",
            onClick: r[17] || (r[17] = (f) => i.value = null)
          }, "Annulla"),
          e("button", {
            type: "button",
            class: "btn btn-primary",
            disabled: t.value,
            onClick: I
          }, "Salva", 8, Eo)
        ]),
        default: P(() => [
          i.value.key === "name" ? (l(), o(S, { key: 0 }, [
            e("label", $o, [
              r[27] || (r[27] = k("Nome dell'attività", -1)),
              A(e("input", {
                "onUpdate:modelValue": r[4] || (r[4] = (f) => i.value.settings.business_name = f),
                class: "input"
              }, null, 512), [
                [N, i.value.settings.business_name]
              ])
            ]),
            r[28] || (r[28] = e("p", { class: "muted pz-small pz-m0" }, "Compare nelle email e nella pagina per annullare.", -1))
          ], 64)) : i.value.key === "phone" ? (l(), o(S, { key: 1 }, [
            e("label", _o, [
              r[29] || (r[29] = k("Telefono", -1)),
              A(e("input", {
                "onUpdate:modelValue": r[5] || (r[5] = (f) => i.value.settings.business_phone = f),
                class: "input",
                type: "tel"
              }, null, 512), [
                [N, i.value.settings.business_phone]
              ])
            ]),
            r[30] || (r[30] = e("p", { class: "muted pz-small pz-m0" }, "Lo mostriamo a chi non può più prenotare o annullare online.", -1))
          ], 64)) : i.value.key === "sender" ? (l(), o(S, { key: 2 }, [
            e("label", wo, [
              r[31] || (r[31] = k("Nome del mittente", -1)),
              A(e("input", {
                "onUpdate:modelValue": r[6] || (r[6] = (f) => i.value.settings.sender_name = f),
                class: "input",
                placeholder: i.value.settings.business_name
              }, null, 8, ho), [
                [N, i.value.settings.sender_name]
              ])
            ]),
            e("label", Co, [
              r[32] || (r[32] = k("Indirizzo del mittente", -1)),
              A(e("input", {
                "onUpdate:modelValue": r[7] || (r[7] = (f) => i.value.settings.sender_email = f),
                class: "input",
                type: "email"
              }, null, 512), [
                [N, i.value.settings.sender_email]
              ])
            ]),
            r[34] || (r[34] = e("p", { class: "muted pz-small pz-m0" }, "Usa un indirizzo del dominio del sito: le email finiscono meno spesso nello spam. Vuoto: noreply@ del sito.", -1)),
            e("label", Vo, [
              r[33] || (r[33] = k("Le risposte dei clienti arrivano a", -1)),
              A(e("input", {
                "onUpdate:modelValue": r[8] || (r[8] = (f) => i.value.settings.reply_to = f),
                class: "input",
                type: "email"
              }, null, 512), [
                [N, i.value.settings.reply_to]
              ])
            ])
          ], 64)) : i.value.key === "notify" ? (l(), o(S, { key: 3 }, [
            B(V(he), {
              modelValue: i.value.settings.notify,
              "onUpdate:modelValue": r[9] || (r[9] = (f) => i.value.settings.notify = f),
              label: "Avvisi",
              text: "Avvisami a ogni nuova prenotazione e annullamento"
            }, null, 8, ["modelValue"]),
            i.value.settings.notify ? (l(), o("label", Uo, [
              r[35] || (r[35] = k("Indirizzo", -1)),
              A(e("input", {
                "onUpdate:modelValue": r[10] || (r[10] = (f) => i.value.settings.notify_email = f),
                class: "input",
                type: "email"
              }, null, 512), [
                [N, i.value.settings.notify_email]
              ])
            ])) : w("", !0)
          ], 64)) : i.value.key === "notes" ? (l(), o(S, { key: 4 }, [
            B(V(he), {
              modelValue: i.value.settings.notes_field,
              "onUpdate:modelValue": r[11] || (r[11] = (f) => i.value.settings.notes_field = f),
              label: "Campo note",
              text: "Mostra il campo note nel modulo"
            }, null, 8, ["modelValue"]),
            r[36] || (r[36] = e("p", { class: "muted pz-small pz-m0" }, "Il cliente può scrivere allergie, seggiolone, occasioni. Lo vedi nell'elenco sotto il nome.", -1))
          ], 64)) : i.value.key === "terms" ? (l(), o(S, { key: 5 }, [
            e("div", So, [
              (l(), o(S, null, E(b, (f, C) => e("button", {
                key: C,
                type: "button",
                "aria-pressed": i.value.lang === C ? "true" : "false",
                onClick: (D) => (i.value.lang = C, i.value.termsKey++)
              }, c(f), 9, Ao)), 64))
            ]),
            e("label", xo, [
              r[37] || (r[37] = k("Testo della casella", -1)),
              A(e("input", {
                "onUpdate:modelValue": r[12] || (r[12] = (f) => i.value.terms[i.value.lang].label = f),
                class: "input"
              }, null, 512), [
                [N, i.value.terms[i.value.lang].label]
              ])
            ]),
            e("div", Lo, [
              r[38] || (r[38] = e("span", null, "Condizioni", -1)),
              (l(), G(V(Ne), {
                id: `pz-terms-${i.value.lang}`,
                key: i.value.termsKey,
                modelValue: i.value.terms[i.value.lang].text,
                "onUpdate:modelValue": r[13] || (r[13] = (f) => i.value.terms[i.value.lang].text = f),
                label: "Condizioni"
              }, null, 8, ["id", "modelValue"]))
            ]),
            e("p", Mo, "Il cliente le apre dal modulo prima di accettare. Se le cambi, le prenotazioni già fatte restano legate alla versione accettata (oggi la " + c(_.value.terms.version) + ").", 1)
          ], 64)) : i.value.key === "page" ? (l(), o(S, { key: 6 }, [
            e("label", No, [
              r[40] || (r[40] = k("Pagina del sito ", -1)),
              A(e("select", {
                "onUpdate:modelValue": r[14] || (r[14] = (f) => i.value.settings.manage_page = f),
                class: "input"
              }, [
                r[39] || (r[39] = e("option", { value: "" }, "Nessuna", -1)),
                (l(!0), o(S, null, E(u.value, (f) => (l(), o("option", {
                  key: f,
                  value: f
                }, "/" + c(f), 9, qo))), 128))
              ], 512), [
                [ge, i.value.settings.manage_page]
              ])
            ]),
            r[41] || (r[41] = e("p", { class: "muted pz-small pz-m0" }, [
              k("Il link nelle email porta qui. La pagina deve contenere il blocco «Gestione prenotazione»: "),
              e("code", null, '<div k-plugin="prenotazioni:gestione"></div>'),
              k(".")
            ], -1))
          ], 64)) : i.value.key === "reasons" ? (l(), o(S, { key: 7 }, [
            e("div", Do, [
              (l(), o(S, null, E(b, (f, C) => e("button", {
                key: C,
                type: "button",
                "aria-pressed": i.value.lang === C ? "true" : "false",
                onClick: (D) => i.value.lang = C
              }, c(f), 9, Io)), 64))
            ]),
            e("label", jo, [
              r[42] || (r[42] = k("Un motivo per riga", -1)),
              A(e("textarea", {
                "onUpdate:modelValue": r[15] || (r[15] = (f) => i.value.reasons[i.value.lang] = f),
                class: "input",
                rows: "7"
              }, null, 512), [
                [N, i.value.reasons[i.value.lang]]
              ])
            ]),
            r[43] || (r[43] = e("p", { class: "muted pz-small pz-m0" }, "L'ordine è quello che vedi quando rifiuti. «Nessun motivo» e «Altro motivo…» ci sono sempre.", -1))
          ], 64)) : i.value.key === "keep" ? (l(), o(S, { key: 8 }, [
            e("label", To, [
              r[45] || (r[45] = k("Anonimizza dopo ", -1)),
              A(e("select", {
                "onUpdate:modelValue": r[16] || (r[16] = (f) => i.value.settings.retention_months = f),
                class: "input"
              }, [...r[44] || (r[44] = [
                e("option", { value: 6 }, "6 mesi", -1),
                e("option", { value: 12 }, "12 mesi", -1),
                e("option", { value: 24 }, "24 mesi", -1)
              ])], 512), [
                [
                  ge,
                  i.value.settings.retention_months,
                  void 0,
                  { number: !0 }
                ]
              ])
            ]),
            r[46] || (r[46] = e("p", { class: "muted pz-small pz-m0" }, "Le prenotazioni più vecchie perdono nome, telefono, email e note. I numeri per giorno e orario restano. Indicalo nell'informativa privacy del sito.", -1))
          ], 64)) : w("", !0)
        ]),
        _: 1
      }, 8, ["title", "width"])) : w("", !0)
    ]));
  }
}, Po = { class: "pz" }, Oo = { class: "pz-head" }, Fo = {
  class: "btn btn-white",
  href: "#/"
}, Bo = { class: "pz-head-actions" }, Go = ["onClick"], Ko = {
  class: "pz-tabs",
  "aria-label": "Sezioni"
}, Yo = ["href", "aria-current", "onClick"], Wo = {
  __name: "Panel",
  props: {
    plugin: { type: Object, required: !0 },
    view: { type: String, default: "" },
    path: { type: String, default: "" },
    query: { type: Object, default: () => ({}) },
    go: { type: Function, required: !0 }
  },
  setup(x) {
    const $ = x, g = [
      { key: "", label: "Prenotazioni" },
      { key: "disponibilita", label: "Disponibilità" },
      { key: "email", label: "Email" },
      { key: "impostazioni", label: "Impostazioni" }
    ], _ = T(() => $.path.split("/")[0] || ""), i = T(() => _.value === "calendario" ? "" : g.some((v) => v.key === _.value) ? _.value : ""), t = T(() => ({ "": _.value === "calendario" ? nn : Kl, disponibilita: Va, email: lo, impostazioni: Ro })[i.value]), b = Re([]);
    return Se("pz-actions", b), Se("pz-go", (v, u) => $.go(v, u)), (v, u) => (l(), o("div", Po, [
      e("header", Oo, [
        e("a", Fo, [
          B(V(W), { name: "back" }),
          u[0] || (u[0] = k("Torna all'editor", -1))
        ]),
        u[1] || (u[1] = e("h1", { class: "pz-title" }, "Prenotazioni", -1)),
        e("div", Bo, [
          (l(!0), o(S, null, E(b.value, (d) => (l(), o("button", {
            key: d.label,
            type: "button",
            class: Z(["btn", d.primary ? "btn-primary" : "pz-ghost"]),
            onClick: (a) => d.run()
          }, [
            d.icon ? (l(), G(V(W), {
              key: 0,
              name: d.icon
            }, null, 8, ["name"])) : w("", !0),
            k(c(d.label), 1)
          ], 10, Go))), 128))
        ])
      ]),
      e("nav", Ko, [
        (l(), o(S, null, E(g, (d) => e("a", {
          key: d.key,
          href: `#/app/prenotazioni${d.key ? "/" + d.key : ""}`,
          class: Z({ "is-on": i.value === d.key }),
          "aria-current": i.value === d.key ? "page" : void 0,
          onClick: be((a) => $.go(d.key), ["prevent"])
        }, c(d.label), 11, Yo)), 64))
      ]),
      (l(), G(Pe(t.value), {
        key: i.value,
        query: $.query
      }, null, 8, ["query"]))
    ]));
  }
}, Jo = { views: { pannello: Wo } };
export {
  Jo as default
};
