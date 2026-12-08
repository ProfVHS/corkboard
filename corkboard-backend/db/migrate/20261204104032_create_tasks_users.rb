class CreateTasksUsers < ActiveRecord::Migration[8.1]
  def change
    create_table :tasks_users, id: :uuid do |t|
      t.references :task, type: :uuid, null: false, foreign_key: { on_delete: :cascade }
      t.references :user, type: :uuid, null: false, foreign_key: { on_delete: :cascade }
      t.timestamps
    end

    add_index :tasks_users, [:task_id, :user_id], unique: true

    reversible do |dir|
      dir.up do
        execute <<~SQL
          INSERT INTO tasks_users (id, task_id, user_id, created_at, updated_at)
          SELECT gen_random_uuid(), id, user_id, NOW(), NOW()
          FROM tasks
          WHERE user_id IS NOT NULL
        SQL
      end
    end

    remove_reference :tasks, :user, type: :uuid, foreign_key: { on_delete: :nullify }, index: true
  end
end
