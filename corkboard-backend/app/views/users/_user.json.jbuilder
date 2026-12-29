json.extract! user, :id, :username, :role, :created_at, :updated_at, :color
json.avatar_url user.avatar_url
json.preferences do
  json.task_display user.user_preference&.task_display
  json.show_board_tags user.user_preference&.show_board_tags
  json.spellcheck user.user_preference&.spellcheck
  json.hide_avatars user.user_preference&.hide_avatars
end
