# A new channel, start to end
The user gives an idea ("naya channel: cricket facts"). Claude does everything except the three steps marked USER.

1. Agree on the name with the user. `python3 new_channel.py <folder> <handle> silent|kokoro`.
2. Fill `CLAUDE.md` (use a close channel as the model) and `topics.md` (10 or more, best first). No TODO may stay.
3. Draw the profile photo (1080x1080, readable at 40 px) and write the English bio (at most 150 characters). Send the photo to the user.
4. **USER: make the Instagram account** with that handle. Password and code are typed only by the user. If the handle is taken, change it in `config.json`.
5. In the browser, with the new account active (check the handle before every change, never touch the personal account): photo, name, bio, Creator account.
6. Meta app "DSA Dekho": invite the account as Instagram tester, accept the invite in the new account. Ask the user first, accepting also accepts Meta's terms. Copy the account number (17841...) shown there into `ig_user_id`.
7. Push the folder. The channel is not in `schedule.json` yet, so nothing is posted.
8. **USER: generate the token** in the Meta app and **save it** as the GitHub secret named in `config.json`. Never in chat, never in a file: this repo is public. Claude does not look at or type it.
9. Nothing more to do: `connect.yml` runs every 3 hours in the daytime (or at once with "Run workflow"), checks that the token belongs to the handle and adds the channel to `schedule.json`. A wrong token fails the run and changes nothing.

The channels share one post an hour, so every new channel means fewer posts for the others: 19 a day divided by the number of channels.
