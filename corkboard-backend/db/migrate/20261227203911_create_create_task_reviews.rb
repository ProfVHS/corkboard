class CreateCreateTaskReviews < ActiveRecord::Migration[8.1]
  def change
    create_table :task_reviews, id: :uuid do |t|
      t.references :task, type: :uuid, null: false, foreign_key: true, index: { unique: true }
      t.references :user, type: :uuid, null: false, foreign_key: true
      t.timestamps
    end
  end
end
