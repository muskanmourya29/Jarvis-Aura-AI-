
package com.muskan.aura;

import android.Manifest;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.provider.ContactsContract;

import androidx.core.content.ContextCompat;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.JSObject;
import com.getcapacitor.JSArray;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.PermissionState;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "Contacts",
    permissions = {
        @Permission(
            alias = "contacts",
            strings = { Manifest.permission.READ_CONTACTS }
        )
    }
)
public class ContactsPlugin extends Plugin {

    @PluginMethod
    public void requestContactsPermission(PluginCall call) {
        requestPermissionForAlias(
            "contacts",
            call,
            "contactsPermissionCallback"
        );
    }

    @PermissionCallback
    private void contactsPermissionCallback(PluginCall call) {

        boolean granted =
            getPermissionState("contacts") == PermissionState.GRANTED;

        JSObject result = new JSObject();
        result.put("granted", granted);
        call.resolve(result);
    }

    @PluginMethod
    public void searchContacts(PluginCall call) {

        if (ContextCompat.checkSelfPermission(
                getContext(),
                Manifest.permission.READ_CONTACTS
        ) != PackageManager.PERMISSION_GRANTED) {
            call.reject("Contacts permission not granted.");
            return;
        }

        String searchName = call.getString("name");

        if (searchName == null || searchName.trim().isEmpty()) {
            call.reject("Please provide a contact name.");
            return;
        }

        JSArray contacts = new JSArray();

        String[] projection = {
            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
            ContactsContract.CommonDataKinds.Phone.NUMBER
        };

        try (Cursor cursor = getContext().getContentResolver().query(
            ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
            projection,
            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " LIKE ?",
            new String[]{"%" + searchName.trim() + "%"},
            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " ASC"
        )) {

            if (cursor != null) {
                while (cursor.moveToNext()) {

                    String name = cursor.getString(0);
                    String number = cursor.getString(1);

                    JSObject contact = new JSObject();
                    contact.put("name", name);
                    contact.put("number", number);

                    contacts.put(contact);
                }
            }

            JSObject result = new JSObject();
            result.put("contacts", contacts);
            call.resolve(result);

        } catch (Exception e) {
            call.reject("Unable to search contacts.", e);
        }
    }
}
