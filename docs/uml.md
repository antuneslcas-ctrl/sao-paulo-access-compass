# Rota Livre — Diagramas UML

Todos os diagramas estão em **Mermaid** e são renderizados pelo próprio GitHub.

---

## 1. Diagrama de casos de uso

```mermaid
graph LR
    Visitante((Visitante))
    Vistoriador((Vistoriador))
    Equipe((Equipe de vistoria))

    Visitante --> UC1[Explorar mapa da cidade]
    Visitante --> UC2[Filtrar pontos por situação]
    Visitante --> UC3[Buscar ponto por endereço]
    Visitante --> UC4[Relatar barreira]
    Vistoriador --> UC5[Registrar vistoria de campo]
    Equipe --> UC6[Validar relato recebido]
    Equipe --> UC7[Recalcular nota do ponto]

    UC1 -.include.-> UC8[Carregar tiles do OpenStreetMap]
    UC4 -.extend.-> UC9[Informar contato para retorno]
    UC6 -.include.-> UC7
```

---

## 2. Diagrama de classes

```mermaid
classDiagram
    class AccessPoint {
        +string id
        +string name
        +AccessCategory category
        +AccessStatus status
        +number score
        +string address
        +string district
        +number lat
        +number lng
        +string notes
        +string lastUpdate
        +number reports
    }

    class AccessStatus {
        <<enumeration>>
        ok
        warn
        bad
    }

    class AccessCategory {
        <<enumeration>>
        transporte
        calcada
        rampa
        piso_tatil
        banheiro
        saude
        equipamento
        lazer
        estacionamento
    }

    class PointFilter {
        +string query
        +AccessCategory[] categories
        +AccessStatus[] statuses
    }

    class CityBounds {
        +string name
        +number[] center
        +number zoom
        +number south
        +number west
        +number north
        +number east
    }

    class AccessibilityRules {
        <<module>>
        +statusFromScore(score) AccessStatus
        +clampScore(score) number
        +averageScore(points) number
        +countByStatus(points) Record~AccessStatus_number~
        +filterPoints(points, filter) AccessPoint[]
        +sortByScore(points, order) AccessPoint[]
        +cityStats(points) CityStat[]
    }

    class AccessMap {
        <<component>>
        -containerRef
        -mapRef
        -markersRef
        +render()
    }

    class PointCard {
        <<component>>
        +point: AccessPoint
        +render()
    }

    class StatusBadge {
        <<component>>
        +status: AccessStatus
        +withHint: boolean
        +render()
    }

    class ReportForm {
        <<component>>
        -values: ReportValues
        -sent: ReportValues
        +onSubmit(values)
    }

    class ReportValues {
        +string local
        +AccessCategory category
        +string description
        +string severity
        +string email
    }

    AccessPoint --> AccessStatus : status
    AccessPoint --> AccessCategory : category
    AccessibilityRules ..> AccessPoint : usa
    AccessibilityRules ..> PointFilter : recebe
    PointFilter --> AccessCategory
    PointFilter --> AccessStatus
    AccessMap --> AccessPoint : desenha
    PointCard --> AccessPoint : exibe
    PointCard --> StatusBadge : usa
    ReportForm --> ReportValues : valida
    ReportValues --> AccessCategory : category
    AccessMap ..> CityBounds : centra
```

---

## 3. Diagrama de sequência — filtrar pontos no mapa

```mermaid
sequenceDiagram
    actor U as Usuário
    participant H as Home (index.tsx)
    participant R as Regras (data/accessibility.ts)
    participant M as AccessMap (Leaflet)

    U->>H: clica no selo "Crítico"
    H->>H: setActive(["bad"])
    H->>R: filterPoints(ACCESS_POINTS, {statuses:["bad"]})
    R-->>H: pontos críticos
    H->>M: <AccessMap points={visiveis}/>
    M->>M: import("leaflet") na primeira renderização
    M->>M: layerGroup.clearLayers()
    loop para cada ponto recebido
        M->>M: marker(lat, lng) com ícone da situação
    end
    M-->>U: mapa atualizado com os marcadores
```

---

## 4. Diagrama de sequência — relatar uma barreira

```mermaid
sequenceDiagram
    actor U as Usuário
    participant F as ReportForm (relatar.tsx)
    participant V as Zod
    participant T as Sonner (toast)
    participant E as Equipe de vistoria

    U->>F: preenche local, tipo, descrição e impacto
    U->>F: clica em "Enviar relato"
    F->>V: valida ReportValues
    alt inválido
        V-->>F: erros por campo
        F-->>U: mensagens inline junto ao campo
    else válido
        V-->>F: valores ok
        F->>T: toast.success("Relato registrado para vistoria")
        F-->>U: tela de confirmação
        F->>E: ponto entra na fila de vistoria
    end
```

---

## 5. Diagrama de atividades — cálculo da situação do ponto

```mermaid
flowchart TD
    A[Nota informada] --> B[clampScore: limita a 0-100]
    B --> C{nota >= 75?}
    C -- sim --> D[status = Acessível]
    C -- não --> E{nota >= 45?}
    E -- sim --> F[status = Parcial]
    E -- não --> G[status = Crítico]
    D --> H[renderizar selo com ícone + texto]
    F --> H
    G --> H
```

---

## 6. Diagrama de componentes

```mermaid
graph TD
    subgraph Rutas["src/routes"]
        ROOT["__root.tsx<br/>shell, fontes, metadados"]
        HOME["index.tsx"]
        PONTOS["pontos.tsx"]
        RELATAR["relatar.tsx"]
        SOBRE["sobre.tsx"]
    end

    subgraph Components["src/components"]
        HEADER["site-header.tsx"]
        FOOTER["site-footer.tsx"]
        MAP["access-map.tsx"]
        CARD["point-card.tsx"]
        BADGE["status-badge.tsx"]
    end

    subgraph Domain["src/data"]
        DATA["accessibility.ts<br/>modelo + regras + dados"]
    end

    subgraph Lib["src/lib"]
        UTILS["utils.ts (cn)"]
    end

    ROOT --> HEADER
    ROOT --> FOOTER
    ROOT --> HOME
    ROOT --> PONTOS
    ROOT --> RELATAR
    ROOT --> SOBRE

    HOME --> MAP
    HOME --> CARD
    PONTOS --> MAP
    PONTOS --> CARD
    CARD --> BADGE
    MAP --> DATA
    CARD --> DATA
    HOME --> DATA
    PONTOS --> DATA
    RELATAR --> DATA
    SOBRE --> DATA
    BADGE --> DATA
    CARD --> UTILS
    MAP --> LEAFLET["leaflet<br/>(import dinâmico)"]
    MAP --> OSM["OpenStreetMap tiles"]
```

---

## 7. Diagrama entidade-relacionamento

```mermaid
erDiagram
    PONTO {
        string id PK
        string name
        string category
        int score
        string status "derivado de score"
        string address
        string district
        decimal lat
        decimal lng
        string notes
        date lastUpdate
        int reports
    }

    RELATO {
        string id PK
        string ponto_id FK "opcional: relato de ponto novo"
        string local
        string description
        string severity
        string email "opcional"
        datetime created_at
    }

    VISTORIA {
        string id PK
        string ponto_id FK
        int score_final
        string avaliador
        datetime executed_at
    }

    CRITERIO {
        string code PK
        string name
        int weight
    }

    VISTORIA_CRITERIO {
        string vistoria_id FK
        string criterio_id FK
        bool atendido
    }

    PONTO ||--o{ RELATO : "recebe"
    PONTO ||--o{ VISTORIA : "auditada por"
    VISTORIA ||--o{ VISTORIA_CRITERIO : "aplica"
    CRITERIO ||--o{ VISTORIA_CRITERIO : "avaliado em"
```

---

## 8. Diagrama de implantação

```mermaid
graph LR
    DEV[Dev local<br/>vite dev :8080] --> GIT[(GitHub<br/>rotalivrefinal2)]
    GIT -->|push na branch principal| VERCEL[Vercel]
    VERCEL -->|npm run build| NITRO[Nitro preset vercel]
    NITRO --> OUT[".vercel/output"]
    OUT --> EDGE[Edge Network]
    EDGE --> USER((Usuário))
    USER -->|tiles| OSM[OpenStreetMap]
    USER -->|fontes| GF[Google Fonts]
```
