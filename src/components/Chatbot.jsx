import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { delay, findProduct, formatPrice, starText } from "../lib/helpers";
import { getReply, quickQuestions } from "../lib/chatbot";
import { myOrders } from "../lib/server";

function loadHistory() {
  try {
    return JSON.parse(sessionStorage.getItem("voltix_chat") || "[]");
  } catch (e) {
    return [];
  }
}

/* turns **bold** and new lines in a bot message into React elements */
function renderText(text) {
  const lines = text.split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].split(/\*\*(.+?)\*\*/g);   // odd positions are the bold parts
    const pieces = [];
    for (let j = 0; j < parts.length; j++) {
      if (j % 2 === 1) pieces.push(<b key={j}>{parts[j]}</b>);
      else pieces.push(parts[j]);
    }
    out.push(<span key={i}>{pieces}{i < lines.length - 1 ? <br /> : null}</span>);
  }
  return out;
}

function Chatbot() {
  const store = useStore();
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState(loadHistory);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const busyRef = useRef(false);
  const greetedRef = useRef(false);

  // greet once when there is no history yet
  useEffect(function () {
    if (greetedRef.current) return;
    greetedRef.current = true;
    if (history.length === 0) greet();
  }, []);

  // scroll to the newest message
  useEffect(function () {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [history, typing, open]);

  // footer help links send a question here
  useEffect(function () {
    if (store.chatAsk) ask(store.chatAsk.text);
  }, [store.chatAsk]);

  function saveHistory(list) {
    try {
      sessionStorage.setItem("voltix_chat", JSON.stringify(list.slice(-30)));
    } catch (e) { /* storage blocked */ }
  }

  function addMessage(msg) {
    setHistory(function (old) {
      const list = old.concat([msg]);
      saveHistory(list);
      return list;
    });
  }

  function greet() {
    const user = store.user;
    addMessage({
      who: "bot",
      text: "Hi" + (user ? " " + user.first : "") + "! I'm Volt, your Voltix assistant. I can help you find products within your budget, track orders, and explain shipping, returns and offers. What do you need?"
    });
  }

  function openChat() {
    setOpen(true);
    setTimeout(function () { if (inputRef.current) inputRef.current.focus(); }, 50);
  }

  function clearChat() {
    sessionStorage.removeItem("voltix_chat");
    setHistory([]);
    greet();
  }

  /* called when the customer sends a message */
  function ask(text) {
    if (busyRef.current) return;
    openChat();
    addMessage({ who: "user", text: text });
    busyRef.current = true;
    setTyping(true);
    // the reply is a Promise: work out the answer, wait a moment (typing dots), then show it
    new Promise(function (resolve) {
      resolve(getReply(text, {
        user: store.user,
        orders: myOrders(store.user),
        totals: store.totals,
        cartCount: store.cartCount
      }));
    })
      .then(function (reply) { return delay(600).then(function () { return reply; }); })
      .then(function (reply) {
        setTyping(false);
        addMessage({ who: "bot", text: reply.text, products: reply.products });
      })
      .catch(function () {
        setTyping(false);
        addMessage({ who: "bot", text: "Sorry, something went wrong on my side. Please try asking again." });
      })
      .finally(function () { busyRef.current = false; });
  }

  function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (text) {
      setInput("");
      ask(text);
    }
  }

  function addFromChat(p) {
    store.addToCart(p.id, 1);
    store.showToast("Added to cart — " + (p.name.length > 36 ? p.name.slice(0, 36) + "…" : p.name));
  }

  return (
    <div>
      <button className={"chat-fab" + (open ? " hide" : "")} id="chat-fab" type="button" aria-label="Open chat assistant" onClick={openChat}>
        <svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"></path><path d="M8.5 11h7M8.5 14h4"></path></svg>
      </button>

      <section className="chat-panel" id="chat-panel" hidden={!open} aria-label="Voltix assistant">
        <div className="chat-head">
          <div className="chat-avatar">⚡</div>
          <div className="chat-title"><b>Volt · Voltix Assistant</b><small>● Online — replies instantly</small></div>
          <button id="chat-clear" type="button" aria-label="Clear chat" title="Clear chat" onClick={clearChat}>↺</button>
          <button id="chat-close" type="button" aria-label="Close chat" onClick={function () { setOpen(false); }}>✕</button>
        </div>

        <div className="chat-body" id="chat-body" aria-live="polite" ref={bodyRef}>
          {history.map(function (msg, index) {
            return (
              <div className={"msg " + msg.who} key={index}>
                <div className="bubble">{renderText(msg.text)}</div>
                {msg.products && msg.products.length > 0 && (
                  <div className="chat-products">
                    {msg.products.map(function (id) {
                      const p = findProduct(id);
                      if (!p) return null;
                      const link = "/product?id=" + encodeURIComponent(p.id);
                      return (
                        <div className="chat-prod" key={id}>
                          <Link to={link}><img src={p.images[0]} alt="" /></Link>
                          <div>
                            <Link to={link}><b>{p.name}</b></Link>
                            <small>{starText(p.rating)} {p.rating.toFixed(1)}</small>
                            <span>{formatPrice(p.price)}</span>
                          </div>
                          <button type="button" aria-label="Add to cart" onClick={function () { addFromChat(p); }}>+</button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          {typing && (
            <div className="msg bot" id="typing">
              <div className="bubble typing"><i></i><i></i><i></i></div>
            </div>
          )}
        </div>

        <div className="chat-chips" id="chat-chips">
          {quickQuestions.map(function (q) {
            return <button type="button" key={q} onClick={function () { ask(q); }}>{q}</button>;
          })}
        </div>

        <form className="chat-form" id="chat-form" autoComplete="off" onSubmit={send}>
          <input id="chat-input" type="text" maxLength={300} placeholder="Ask about products, orders, offers…" aria-label="Type your message"
            value={input} onChange={function (e) { setInput(e.target.value); }} ref={inputRef} />
          <button type="submit" aria-label="Send message">➤</button>
        </form>
      </section>
    </div>
  );
}

export default Chatbot;
