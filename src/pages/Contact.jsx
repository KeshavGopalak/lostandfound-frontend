import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    // TODO: send message to backend or email service
    console.log("Contact message", { name, email, message });
    setName("");
    setEmail("");
    setMessage("");
    alert("Message sent (demo)");
  };

  return (
    <div className="min-h-screen from-slate-50 to-white  dark:from-slate-900 dark:to-black pt-28 pb-12">
      <div className="mx-auto max-w-3xl px-4">
        <h1 className="text-3xl font-extrabold text-foreground mb-4 transition-transform duration-400 ease-out">Contact Us</h1>
        <p className="text-muted-foreground mb-6">Have a question or need help? Send us a message and we'll get back to you.</p>

        <Card className="p-6 shadow-lg transform transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 dark:bg-slate-900 dark:shadow-xl">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input className="transition-shadow duration-200 focus:shadow-md text-foreground placeholder:text-muted-foreground dark:placeholder:text-muted-foreground" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>

            <div>
              <Label>Email</Label>
              <Input className="transition-shadow duration-200 focus:shadow-md text-foreground placeholder:text-muted-foreground dark:placeholder:text-muted-foreground" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <div>
              <Label>Message</Label>
              <Textarea className="transition-shadow duration-200 focus:shadow-md text-foreground placeholder:text-muted-foreground dark:placeholder:text-muted-foreground" value={message} onChange={(e) => setMessage(e.target.value)} required />
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="primary" className="transform transition-transform duration-150 hover:scale-[1.02]">Send message</Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
