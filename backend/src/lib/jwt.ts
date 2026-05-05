import jwt from "jsonwebtoken";

type TokenPayload = {
  sub: string;
  email: string;
};

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export function signToken(payload: TokenPayload) {
  console.log("JWT_SECRET no sign:", JWT_SECRET);

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "7d",
  });
}

export function verifyToken(token: string): TokenPayload {
  console.log("JWT_SECRET no verify:", JWT_SECRET);
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
}
