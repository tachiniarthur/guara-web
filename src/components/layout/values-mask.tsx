"use client";

import { useEffect } from "react";

import { usePrivacy } from "@/stores/privacy";

/** "R$ 1.249,90", "US$ 300,00", "R$ 3,0 milhões", "R$ 1,7 mi", "R$ 46 mil" → "R$ •••", "US$ •••". */
const MONEY = /(R|US)\$([\s\u00a0])\d(?:[\d.,]*\d)?(?:[\s\u00a0](?:mil|milhões|milhão|mi)\b)?/g;

type MaskedText = { original: string; masked: string };

/**
 * Esconde os valores em dinheiro da tela inteira enquanto "ocultar valores" estiver ligado: troca
 * o texto, guarda o original e acompanha o que aparecer ou mudar depois (dados que chegam,
 * navegação, menus).
 */
export function ValuesMask() {
  const hidden = usePrivacy((state) => state.hidden);

  useEffect(() => {
    if (!hidden) return;
    const maskedTexts = new Map<Text, MaskedText>();

    const maskText = (text: Text) => {
      const original = text.data;
      if (original === maskedTexts.get(text)?.masked) return;
      const masked = original.replace(MONEY, "$1$$$2•••");
      if (masked === original) {
        maskedTexts.delete(text);
        return;
      }
      maskedTexts.set(text, { original, masked });
      text.data = masked;
    };
    const maskTree = (node: Node) => {
      // O `TreeWalker` não visita a própria raiz: um nó de texto solto é tratado aqui.
      if (node instanceof Text) return maskText(node);
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        if (walker.currentNode instanceof Text) maskText(walker.currentNode);
      }
    };

    maskTree(document.body);
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "characterData") maskTree(record.target);
        record.addedNodes.forEach(maskTree);
        record.removedNodes.forEach((node) => {
          if (node instanceof Text && !node.isConnected) maskedTexts.delete(node);
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      maskedTexts.forEach(({ original, masked }, text) => {
        // Só volta o que continua como a máscara deixou: o React pode ter trocado o texto.
        if (text.isConnected && text.data === masked) text.data = original;
      });
    };
  }, [hidden]);

  return null;
}
