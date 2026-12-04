# Birthday Wishes Site
1. Public repo banao, saari files upload karo (`.github` folder bhi).
2. Settings > Pages > Deploy from a branch > main / root.
3. GitHub > Settings > Developer settings > Fine-grained tokens: sirf is repo ke liye, Contents: Read and write.
4. `/admin.html` kholo, login karo, `username/repo` aur token daalo, Connect.
5. Repo Settings > Secrets and variables > Actions: sirf ek secret MAIL_PASS (Gmail App Password).
6. Actions > Birthday reminder > Run workflow (test mail).
