json.message "User #{@user[:username]} was successfully invited"
json.status "success"
json.user do
  json.extract! @user, :id, :username, :role, :color
  json.avatar_url @user.avatar_url
end