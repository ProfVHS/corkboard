require "rails_helper"

RSpec.describe ApplicationCable::Connection, type: :channel do
  it "rejects a connection without a token" do
    expect { connect "/cable" }.to have_rejected_connection
  end

  it "accepts a connection with a valid token" do
    user = User.create!(username: "Member", password: "password123", color: "#ffffff")
    token, _payload = Warden::JWTAuth::UserEncoder.new.call(user, :user, nil)

    connect "/cable?token=#{token}"
    expect(connection.current_user).to eq(user)
  end
end
