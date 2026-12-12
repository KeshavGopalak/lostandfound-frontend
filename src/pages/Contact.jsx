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
    alert("This demo form isn't connected, so your message wasn't sent.");
  };

  return (
    <div className="min-h-screen bg-background pt-28 pb-12">
      <div className="mx-auto max-w-3xl px-4">
        <h1 className="text-3xl font-extrabold text-foreground mb-4 transition-transform duration-400 ease-out">Contact</h1>
        <p className="text-muted-foreground mb-6">Need help with a listing or claim? This demo form isn't connected, so messages won't reach the school team.</p>

        <Card className="p-7">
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
              <Button type="submit" variant="primary">Submit demo form</Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
