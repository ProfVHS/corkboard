RSpec.shared_context 'user_seed' do
  let!(:user1) { User.create!(username: "User1", password: "password123", color: "#111111") }
  let!(:user2) { User.create!(username: "User2", password: "password123", color: "#222222") }
  let!(:user3) { User.create!(username: "User3", password: "password123", color: "#333333") }
  let!(:user4) { User.create!(username: "User4", password: "password123", color: "#444444") }
  let!(:user5) { User.create!(username: "User5", password: "password123", color: "#555555") }
  let!(:superadmin) { User.create!(username: "superadmin", password: "password123", role: "superadmin", color: "#ffffff") }
end