require "active_support/core_ext/integer/time"

Rails.application.configure do
  config.enable_reloading = false
  config.eager_load = true

  config.consider_all_requests_local = false
  config.public_file_server.headers = { "cache-control" => "public, max-age=#{1.year.to_i}" }
  config.active_storage.service = :railway_s3
  config.log_tags = [ :request_id ]
  config.logger   = ActiveSupport::TaggedLogging.logger(STDOUT)
  config.log_level = ENV.fetch("RAILS_LOG_LEVEL", "info")
  config.silence_healthcheck_path = "/up"
  config.active_support.report_deprecations = false
  config.cache_store = :memory_store
  config.active_job.queue_adapter = :sidekiq

  config.action_mailer.default_url_options = { host: "example.com" }
  Rails.application.routes.default_url_options = { host: ENV.fetch("APP_HOST", "localhost:3000"), protocol: "https" }
  config.i18n.fallbacks = true
  config.active_record.dump_schema_after_migration = false
  config.active_record.attributes_for_inspect = [ :id ]

  config.action_cable.url = ENV.fetch("WS_URL", "ws://localhost:3000/cable")
  allowed_origins = ENV.fetch("ALLOWED_ORIGINS", "").split(",").map(&:strip).reject(&:empty?)
  config.action_cable.allowed_request_origins = allowed_origins.compact
end
