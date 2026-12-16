RSpec.shared_context 'workspace_seed' do
  include_context 'user_seed'

  let!(:user1_workspace) { Workspace.find_by!(name: "User1's Workspace", color: "#10A876") }
  let!(:user2_workspace) { Workspace.find_by!(name: "User2's Workspace", color: "#20B356") }
  let!(:user3_workspace) { Workspace.find_by!(name: "User3's Workspace", color: "#07A5C0") }
  let!(:user4_workspace) { Workspace.find_by!(name: "User4's Workspace", color: "#3676DF") }
  let!(:user5_workspace) { Workspace.find_by!(name: "User5's Workspace", color: "#5A5DDB") }
  let!(:second_user1_workspace) { Workspace.create!(name: "User1 Workspace Two", owner: user1, color: "#7E54DF") }
  let!(:second_user2_workspace) { Workspace.create!(name: "User2 Workspace Two", owner: user2, color: "#D6428B") }
  let!(:second_user3_workspace) { Workspace.create!(name: "User3 Workspace Two", owner: user3, color: "#DD3A56") }

  before do
    second_user1_workspace.users << [user1, user2, user3, user4, user5]
    second_user2_workspace.users << [user1, user2]
    second_user3_workspace.users << [user3, user4, user5]
  end
end