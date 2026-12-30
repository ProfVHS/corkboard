# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_30_222428) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "citext"
  enable_extension "pg_catalog.plpgsql"
  enable_extension "pgcrypto"

  # Custom types defined in this database.
  # Note that some types may not work with other database engines. Be careful if changing database.
  create_enum "hide_avatars_type", ["none", "all", "workspaces", "users"]

  create_table "active_storage_attachments", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "blob_id", null: false
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.uuid "record_id", null: false
    t.string "record_type", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.string "content_type"
    t.datetime "created_at", null: false
    t.string "filename", null: false
    t.string "key", null: false
    t.text "metadata"
    t.string "service_name", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "blocked_tasks", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "blocked_by_task_id", null: false
    t.datetime "created_at", null: false
    t.uuid "task_id", null: false
    t.datetime "updated_at", null: false
    t.index ["blocked_by_task_id"], name: "index_blocked_tasks_on_blocked_by_task_id"
    t.index ["task_id", "blocked_by_task_id"], name: "index_blocked_tasks_on_task_id_and_blocked_by_task_id", unique: true
    t.index ["task_id"], name: "index_blocked_tasks_on_task_id"
    t.check_constraint "task_id <> blocked_by_task_id", name: "check_task_not_blocking_itself"
  end

  create_table "documents", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.jsonb "content"
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.uuid "owner_id", null: false
    t.uuid "parent_id"
    t.integer "position", default: 0, null: false
    t.uuid "task_id"
    t.datetime "updated_at", null: false
    t.uuid "workspace_id", null: false
    t.binary "yjs_state"
    t.index ["parent_id"], name: "index_documents_on_parent_id"
    t.index ["workspace_id", "parent_id", "position"], name: "index_documents_on_workspace_id_and_parent_id_and_position"
  end

  create_table "friendly_id_slugs", force: :cascade do |t|
    t.datetime "created_at"
    t.string "scope"
    t.string "slug", null: false
    t.integer "sluggable_id", null: false
    t.string "sluggable_type", limit: 50
    t.index ["slug", "sluggable_type", "scope"], name: "index_friendly_id_slugs_on_slug_and_sluggable_type_and_scope", unique: true
    t.index ["slug", "sluggable_type"], name: "index_friendly_id_slugs_on_slug_and_sluggable_type"
    t.index ["sluggable_type", "sluggable_id"], name: "index_friendly_id_slugs_on_sluggable_type_and_sluggable_id"
  end

  create_table "releases", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.boolean "completed", null: false
    t.datetime "created_at", null: false
    t.boolean "current", null: false
    t.string "name", null: false
    t.integer "position", null: false
    t.string "status", default: "NOT_QUEUED", null: false
    t.datetime "updated_at", null: false
    t.uuid "workspace_id", null: false
    t.index ["workspace_id", "status", "position"], name: "index_releases_on_workspace_id_and_status_and_position"
  end

  create_table "tags", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "color", null: false
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.uuid "workspace_id", null: false
    t.index ["workspace_id", "name"], name: "index_tags_on_workspace_id_and_name"
    t.index ["workspace_id"], name: "index_tags_on_workspace_id"
  end

  create_table "task_reviews", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.uuid "task_id", null: false
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
    t.index ["task_id"], name: "index_task_reviews_on_task_id", unique: true
    t.index ["user_id"], name: "index_task_reviews_on_user_id"
  end

  create_table "tasks", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "code_name"
    t.integer "code_number"
    t.datetime "created_at", null: false
    t.date "due_date"
    t.string "name"
    t.integer "position"
    t.string "priority"
    t.uuid "release_id"
    t.date "start_date"
    t.string "status"
    t.datetime "updated_at", null: false
    t.uuid "workspace_id"
    t.index ["release_id", "status", "position"], name: "index_tasks_on_release_id_and_status_and_position"
    t.index ["workspace_id", "code_name"], name: "index_tasks_on_workspace_id_and_code_name", unique: true
  end

  create_table "tasks_tags", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.uuid "tag_id", null: false
    t.uuid "task_id", null: false
    t.datetime "updated_at", null: false
    t.index ["tag_id"], name: "index_tasks_tags_on_tag_id"
    t.index ["task_id", "tag_id"], name: "index_tasks_tags_on_task_id_and_tag_id", unique: true
    t.index ["task_id"], name: "index_tasks_tags_on_task_id"
  end

  create_table "tasks_users", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.uuid "task_id", null: false
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
    t.index ["task_id", "user_id"], name: "index_tasks_users_on_task_id_and_user_id", unique: true
    t.index ["task_id"], name: "index_tasks_users_on_task_id"
    t.index ["user_id"], name: "index_tasks_users_on_user_id"
  end

  create_table "user_preferences", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.enum "hide_avatars", default: "none", null: false, enum_type: "hide_avatars_type"
    t.boolean "show_board_tags", default: true, null: false
    t.boolean "spellcheck", default: false, null: false
    t.string "task_display", default: "MODAL", null: false
    t.datetime "updated_at", null: false
    t.uuid "user_id", null: false
    t.index ["user_id"], name: "index_user_preferences_on_user_id", unique: true
  end

  create_table "users", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.string "color", null: false
    t.datetime "created_at", null: false
    t.string "encrypted_password", default: "", null: false
    t.string "jti", null: false
    t.uuid "last_workspace_id"
    t.datetime "remember_created_at"
    t.datetime "reset_password_sent_at"
    t.string "reset_password_token"
    t.string "role", default: "user", null: false
    t.datetime "updated_at", null: false
    t.citext "username", null: false
    t.index ["jti"], name: "index_users_on_jti", unique: true
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
    t.index ["username"], name: "index_users_on_username", unique: true
  end

  create_table "users_workspaces", id: false, force: :cascade do |t|
    t.uuid "user_id", null: false
    t.uuid "workspace_id", null: false
    t.index ["user_id", "workspace_id"], name: "index_users_workspaces_on_user_id_and_workspace_id"
    t.index ["workspace_id", "user_id"], name: "index_users_workspaces_on_workspace_id_and_user_id"
  end

  create_table "workspace_invitations", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.uuid "invited_by_user_id", null: false
    t.uuid "invited_user_id", null: false
    t.string "status", null: false
    t.datetime "updated_at", null: false
    t.uuid "workspace_id", null: false
  end

  create_table "workspaces", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.boolean "auto_assign", default: false
    t.string "code_prefix", limit: 3, null: false
    t.boolean "code_prefix_enabled", default: false, null: false
    t.string "color", null: false
    t.datetime "created_at", null: false
    t.boolean "current", default: false, null: false
    t.string "name", null: false
    t.uuid "owner_id", null: false
    t.string "slug"
    t.datetime "updated_at", null: false
    t.index ["slug"], name: "index_workspaces_on_slug", unique: true
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "blocked_tasks", "tasks"
  add_foreign_key "blocked_tasks", "tasks", column: "blocked_by_task_id"
  add_foreign_key "documents", "documents", column: "parent_id", on_delete: :nullify
  add_foreign_key "documents", "tasks", on_delete: :nullify
  add_foreign_key "documents", "users", column: "owner_id", on_delete: :cascade
  add_foreign_key "documents", "workspaces", on_delete: :cascade
  add_foreign_key "releases", "workspaces", on_delete: :cascade
  add_foreign_key "tags", "workspaces"
  add_foreign_key "task_reviews", "tasks"
  add_foreign_key "task_reviews", "users"
  add_foreign_key "tasks", "releases", on_delete: :cascade
  add_foreign_key "tasks", "workspaces", on_delete: :cascade
  add_foreign_key "tasks_tags", "tags"
  add_foreign_key "tasks_tags", "tasks"
  add_foreign_key "tasks_users", "tasks", on_delete: :cascade
  add_foreign_key "tasks_users", "users", on_delete: :cascade
  add_foreign_key "user_preferences", "users", on_delete: :cascade
  add_foreign_key "users", "workspaces", column: "last_workspace_id", on_delete: :nullify
  add_foreign_key "users_workspaces", "users", on_delete: :cascade
  add_foreign_key "users_workspaces", "workspaces", on_delete: :cascade
  add_foreign_key "workspace_invitations", "users", column: "invited_by_user_id", on_delete: :cascade
  add_foreign_key "workspace_invitations", "users", column: "invited_user_id", on_delete: :cascade
  add_foreign_key "workspace_invitations", "workspaces"
  add_foreign_key "workspaces", "users", column: "owner_id", on_delete: :nullify
end
