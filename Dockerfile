# Build the static export, then serve it
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN npx next build

FROM node:22-alpine
WORKDIR /app
RUN npm install -g serve@14
COPY --from=build /app/out ./out
ENV PORT=3000
EXPOSE 3000
CMD ["sh", "-c", "serve out -l tcp://0.0.0.0:${PORT}"]
