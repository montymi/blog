# Edge

Devices on the [Styx](/projects/styx) network.

## The idea

I didn’t want to have to trust the device. You write one sentence, like `pause`. The Edge app makes it a command for one device and checks your grant. A Raspberry Pi at home claims the command through [Charon](/projects/charon), checks it against the same contract, runs it, and reports back.

The phone is the controller and the television is the display. The sign-in and the permissions are the same ones the apps use.

## What runs today

- A device contract written as JSON Schemas, with a deterministic simulator that needs no hardware.
- A phone remote for a television: play, pause, seek, volume, captions, spoken language, and opening a title on a streaming service.
- Playback is verified from the visible player and its clock, not assumed from the command.
- A television can follow a member through [Chess](/projects/chess), [Zettel](/projects/zettel), and [Sesh](/projects/sesh), showing what is open.

## Not yet

- Smart plugs are built and pass against simulated plugs. The check with real plugs has not been done.
- Voice control through Alexa exists as a private development skill for one household.

## Where it came from

The station, port, and sensor concepts of [Capstone](/projects/capstone), a solar charging station, were mapped onto this contract. Edge uses [Authkit](/projects/authkit) for sign-in and [Langkit](/projects/langkit) for its language.

## Source

This is the public project overview. The [source repository](https://github.com/montymi/edge) is private and requires GitHub access. Edge does not declare a release version, so the project records its source revision. The Started date records the earliest source history date, not a tagged release.
