FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build-env
WORKDIR /app

COPY Server/Server.csproj Server/
COPY Server.Tests/Server.Tests.csproj Server.Tests/

RUN dotnet restore Server.Tests/Server.Tests.csproj

COPY Server/ Server/
COPY Server.Tests/ Server.Tests/

WORKDIR /app/Server.Tests

#CMD ["dotnet", "test", "--logger:trx"]