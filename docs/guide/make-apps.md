# Make Your Own App

In addition to the built-in apps, you can create your own. Open **Apps** in the main window, click **New app**, and choose one of the following:

- **Create with AI**: describe what the app does. AI creates the app and previews it on a capture next to the conversation. Continue the conversation to make changes.
- **Custom instructions**: enter a name and instructions to specify exactly how the model processes the content.
- **Install from file**: install an app from a `.snapp` file.

You can also start from a capture. Click **All apps** above a result, enter what you need, and choose to create the app.

## Create with AI

Describe what the app extracts from a capture and how you use the result, for example:

> Read invoices, list the seller, date and amount, and add a button that copies them as CSV.

The model used for this is shown below the text field, where you can choose another one than for recognition. Creating an app involves writing code, so a more capable model is recommended.

Before you save, the page lists what the app can ask you for, such as connecting to an address or using your AI model, and what it does not ask for. Nothing is installed until you click **Save app**.

## Custom instructions

Your instructions are sent to the model together with the capture or the selected text. Choose what they apply to and what comes back: text, a table, a formula, code, colors or an event. The result is shown the same way as in the matching built-in app.

Fill in **When to use** to let Snippai select the app automatically.

Two placeholders are replaced before the instructions are sent: <code v-pre>{{answerLanguage}}</code> and <code v-pre>{{targetLanguage}}</code>.

## Install from file

Open a `.snapp` file, or choose **Install from file**. Before anything is installed, Snippai lists what the app asks for and which addresses it can connect to.

- An app runs in a sandbox. It sees what you use it on, and cannot open other files on your computer.
- It asks you before it first connects to an address, uses your AI model, reads your records or captures the screen by itself. You can change your answers at any time on the page of the app; see [Permissions](/guide/recognition-modes#permissions).
- Still, only install apps from sources you trust.

## Share an app

To offer an app to everyone, [publish it on the app market](/guide/develop-apps#publish-on-the-app-market). To give it to a few people, send them a file.

Open the app in **Apps** and click **Export…**. Snippai saves it as a `.snapp` file, which others install by opening it.

- The file holds the app only, not your settings, sign-ins, permissions or records.
- For custom instructions, the instructions are in the file. The app Snippai makes of them shows its answer once it is complete, not while it is written.
- If someone already made an app with the same ID, yours is added beside it.

## Write one yourself

Apps can do more than AI creates in one go: upload to a service, edit images and recordings, search your records, or add a page to the main window. [Develop an App](/guide/develop-apps) shows how, from an app without code to one with a page of its own.

## Related pages

- [Apps](/guide/recognition-modes)
- [Develop an app](/guide/develop-apps)
- [Settings](/guide/settings)
