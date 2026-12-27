# == Schema Information
#
# Table name: task_reviews
#
#  id         :uuid             not null, primary key
#  created_at :datetime         not null
#  updated_at :datetime         not null
#  task_id    :uuid             not null
#  user_id    :uuid             not null
#
# Indexes
#
#  index_task_reviews_on_task_id  (task_id) UNIQUE
#  index_task_reviews_on_user_id  (user_id)
#
# Foreign Keys
#
#  fk_rails_...  (task_id => tasks.id)
#  fk_rails_...  (user_id => users.id)
#
class TaskReview < ApplicationRecord
  belongs_to :task
  belongs_to :user
end
