# Wedding Website

This is a a sanitized version of a personal project I did for a self-hosted wedding website. The website contains functionality for:
- Access restriction via user credentials for the guests
- RSVP
- Overview over RSVP responses for the organizer
- Image & video uploads and viewing/downloading
- Information about location, time (including a countdown), schedule and menu for the event
- Overview over select accomodations and parking in the area
- Responsive frontend to adapt to a variety of devices as well as light and dark mode based on the user's system settings

## Technical components

The project is a full-stack application comprised of and relying on the following components:

- nginx reverse-proxy for media file serving
- Express.js backend
- Vanilla HTML & CSS frontend
- PostgreSQL database
- Winston for request and internal logging
- Planned: providing possibility for containerization using Docker

## Getting Started

To ensure proper compatibility of all database interfaces and dependencies, PostgreSQL 16, which this project has been using in production, is recommended.

Installation of PostgreSQL 16 & nginx:
```Linux
sudo apt install postgresql-16
sudo apt install nginx
```

Installation of Node.js v22.22.0 (as stated by [Node.js docs](https://nodejs.org/en/download)):
```
# Download and install nvm:
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.4/install.sh | bash

# in lieu of restarting the shell
\. "$HOME/.nvm/nvm.sh"

# Download and install Node.js:
nvm install 22

# Verify the Node.js version:
node -v # Should print "v22.22.0".

# Verify npm version:
npm -v # Should print "10.9.4".
```

### Setup of PostgreSQL

Database connection parameters are being handled in .env. Hence you are free to run the database under any desired user and database name.

Use the following scripts to create the required tables (adapt the schema to the schema you want to use):

```
CREATE TABLE public.users (
    uid character varying(64) NOT NULL,
    first_name character varying(32) NOT NULL,
    last_name character varying(32) NOT NULL,
    gender character varying(16) NOT NULL
);

CREATE TABLE public.logins (
    uid character varying(64) NOT NULL,
    password character varying(128) NOT NULL,
    salt character varying(128) NOT NULL
);

CREATE TABLE public.users (
    uid character varying(64) NOT NULL,
    first_name character varying(32) NOT NULL,
    last_name character varying(32) NOT NULL,
    gender character varying(16) NOT NULL
);
```
Currently, the project uses pgSessionStore to store user sessions. Unless you exchange it for something else, like Redis, which doesn't use your Postgres database you will need to run this to provide a persistent storage for the sessions: 
```
CREATE TABLE public.express_sessions (
    sid character varying NOT NULL,
    sess json NOT NULL,
    expire timestamp(6) without time zone NOT NULL
);
```

### Configuring nginx

While the majority of the frontend is served by the backend directly, media files are being served through nginx to improve loading times. Since the entirety of the application - including media files - is access restricted however, the backend is configured to provide images through internal file paths using X-Accel-Redirect, thus requiring a specification of two internal routes within the nginx config.

Please make sure to adapt the paths according to your file structure, specifically this section: `<path-to-project>/<repo-root>/`

```
   location /internal-uploads/ {
      internal;
      alias /var/www/<path-to-project>/<repo-root>/public/resources/uploadedImages/;
   }

   location /internal-resources/ {
      internal;
      alias /var/www/<path-to-project>/<repo-root>/public/resources/serverResources/;
   }
```

## Setting image files up correctly

Apart from icons, the application uses some other static image assets. Currently, placeholders for these files have been placed under `/public/resources/serverResources/` you will need to replace if you plan to use them.

Images for `index.html` and `adminPanel.html`:
- The index page and adminPanel are configured to hold up to 4 smaller images (`section-img-*.png` 1-4) and one header image (`top-img.png`).

Images for `parking.html`:
- The page for an overview over parking lots in the vicinity offers the possibility for 1 image per parking lot (`parking-*.png`).

## Utility for creating salted login credentials

For quick generation of salted passwords, you can mount the hashgen route in server.js.

To mount this route, you need to uncomment the import of the specified route near the top of the file as well as the forward in the auth middleware, so that you can access it without requiring authentication.

To prevent any risks from this route, it is recommended to only mount it in a local (or short-lived public) test environment.

For fast access within Visual Studio Code, use `utils/getHashCredentials.rest` (requires REST Client extension) which already contains REST requests for authentication and the `/hashgen` endpoint or open the browser at `127.0.0.1:3000/hashgen` or `<dev-environment-url>/hashgen`.