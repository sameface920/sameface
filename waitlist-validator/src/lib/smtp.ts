import tls from "tls";

interface SmtpOptions {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  to: string;
  subject: string;
  html: string;
}

/**
 * Pure Node.js Zero-Dependency TLS SMTP Client (Port 465)
 * Works with Gmail, Google Workspace, AWS SES, SendGrid, Zoho, etc.
 */
export function sendSmtpEmail(options: SmtpOptions): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect(
      {
        host: options.host,
        port: options.port,
        rejectUnauthorized: false,
      },
      () => {
        // Connected over TLS
      }
    );

    let stage = 0;
    const base64User = Buffer.from(options.user).toString("base64");
    const base64Pass = Buffer.from(options.pass).toString("base64");

    socket.setEncoding("utf-8");

    socket.on("data", (chunk: string) => {
      const response = chunk.toString();

      if (stage === 0 && response.startsWith("220")) {
        socket.write(`EHLO localhost\r\n`);
        stage = 1;
      } else if (stage === 1 && response.startsWith("250")) {
        socket.write(`AUTH LOGIN\r\n`);
        stage = 2;
      } else if (stage === 2 && response.startsWith("334")) {
        socket.write(`${base64User}\r\n`);
        stage = 3;
      } else if (stage === 3 && response.startsWith("334")) {
        socket.write(`${base64Pass}\r\n`);
        stage = 4;
      } else if (stage === 4 && response.startsWith("235")) {
        socket.write(`MAIL FROM:<${options.from}>\r\n`);
        stage = 5;
      } else if (stage === 5 && response.startsWith("250")) {
        socket.write(`RCPT TO:<${options.to}>\r\n`);
        stage = 6;
      } else if (stage === 6 && response.startsWith("250")) {
        socket.write(`DATA\r\n`);
        stage = 7;
      } else if (stage === 7 && response.startsWith("354")) {
        const rawMessage = [
          `From: "SameFace AI Studio" <${options.from}>`,
          `To: <${options.to}>`,
          `Subject: =?UTF-8?B?${Buffer.from(options.subject).toString("base64")}?=`,
          `MIME-Version: 1.0`,
          `Content-Type: text/html; charset=UTF-8`,
          `Content-Transfer-Encoding: 8bit`,
          ``,
          options.html,
          `.`,
          ``,
        ].join("\r\n");

        socket.write(rawMessage);
        stage = 8;
      } else if (stage === 8 && response.startsWith("250")) {
        socket.write(`QUIT\r\n`);
        stage = 9;
        resolve(true);
      } else if (response.startsWith("5") || response.startsWith("4")) {
        socket.destroy();
        reject(new Error(`SMTP Error: ${response.trim()}`));
      }
    });

    socket.on("error", (err) => {
      reject(err);
    });

    socket.setTimeout(15000, () => {
      socket.destroy();
      reject(new Error("SMTP connection timed out after 15 seconds"));
    });
  });
}
