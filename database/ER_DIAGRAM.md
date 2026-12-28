# ER Diagram — PulseFit AI
```mermaid
erDiagram
  USERS ||--o{ WORKOUTS : "plans"
  USERS ||--o{ WORKOUT_SESSIONS : "logs"
  USERS ||--o{ FITNESS_GOALS : "sets"
  USERS ||--o{ PROGRESS : "tracks"
  USERS ||--o{ RECOMMENDATIONS : "receives"
  WORKOUTS ||--o{ WORKOUT_SESSIONS : "instantiates"
```
