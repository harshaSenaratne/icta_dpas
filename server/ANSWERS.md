 ### 11.1

  For 1 million applications, I will run multiple backend servers and put a load balancer in front.
  I will use Kafka to handle heavy traffic times.
  For database performance, I will add indexes, use read replicas, and archive old data.

  ### 11.2

  Topic design

  - permit-submitted
  - permit-status-changed
  - payment-completed
    I will use permitId as the message key to keep event order for each permit.

  Producers and consumers

  - Permit service will publish events.
  - Other services (notification, workflow, reporting) will consume those events.

  Handling failures

  - Retry failed messages.
  - If still failing, send to dead-letter topic.
  - Track consumer lag and errors with monitoring.

  Idempotency

  - Each event will have a unique eventId.
  - Consumer checks if that event was already processed.
  - DB unique rules/upsert will prevent duplicates.

  ### 11.3

  1. Digital Identity platform
     Use for user login and identity verification. Backend validates token and reads user details.
  2. Government Payment platform
     Create payment request from permit flow. Update permit only after payment success callback.
  3. National Data Exchange
     Use secure APIs to check external records. Keep logs for audit.

  ### 11.4 

  If two officers update same permit at same time, one change can overwrite another.
  I will use optimistic locking with version field.
  If version mismatch happens, return conflict and ask user to reload.

  ### 11.5

  Deploy as Docker containers on Kubernetes/ECS.
  Use managed Postgres and Kafka.
  Enable autoscaling, API gateway, logging, monitoring, backups.

