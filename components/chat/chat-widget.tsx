"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { ChatInterface } from "./chat-interface";
import { ChatWidgetToggle } from "./chat-widget-toggle";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {isOpen && (
        <Card className="fixed bottom-24 right-6 z-50 flex h-[600px] w-[400px] flex-col overflow-hidden shadow-xl">
          <ChatInterface variant="widget" />
        </Card>
      )}
      <ChatWidgetToggle isOpen={isOpen} onClick={() => setIsOpen(!isOpen)} />
    </>
  );
}
