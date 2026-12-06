# ── Stage 1: Build Angular Frontend ──
FROM node:22-alpine AS build-env-ui
WORKDIR /app/ui

# Copia e instala dependências do Angular
COPY catdog-frontend/package*.json ./
RUN npm ci --legacy-peer-deps

# Copia o código-fonte e builda o frontend
COPY catdog-frontend/ ./
RUN npm run build -- --configuration production

# ── Stage 2: Build .NET Backend ──
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build-env-api
WORKDIR /app/api

# Copia e restaura dependências do .NET
COPY catdog-backend/catdog-backend-api/catdog-backend-api.csproj catdog-backend-api/
COPY catdog-backend/catdog-backend-domain/catdog-backend-domain.csproj catdog-backend-domain/
RUN dotnet restore catdog-backend-api/catdog-backend-api.csproj

# Copia o código-fonte e compila
COPY catdog-backend/catdog-backend-api/ catdog-backend-api/
COPY catdog-backend/catdog-backend-domain/ catdog-backend-domain/
RUN dotnet publish catdog-backend-api/catdog-backend-api.csproj -c Release -o out

# ── Stage 3: Runtime ──
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app

# Copia os artefatos compilados do backend
COPY --from=build-env-api /app/api/out .

# Copia os artefatos compilados do frontend para a pasta wwwroot do backend
COPY --from=build-env-ui /app/ui/dist/catdog-frontend ./wwwroot

# Expõe a porta que o .NET utilizará e diretórios de persistência local (SQLite + uploads)
RUN mkdir -p /app/data /app/wwwroot/uploads
VOLUME ["/app/data", "/app/wwwroot/uploads"]
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENV DOTNET_hostBuilder__reloadConfigOnChange=false
ENV Database__Provider=Sqlite
ENV ConnectionStrings__Sqlite="Data Source=/app/data/catdog.db"

ENTRYPOINT ["dotnet", "catdog-backend-api.dll"]
