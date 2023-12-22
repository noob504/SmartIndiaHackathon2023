import React from "react";
import { View, Button, Alert } from "react-native";
import axios from "axios";

const ResetButton = () => {
	const sendPostRequest = async () => {
		const url = "http://esp_ip_address/updateData"; // Replace with your ESP's IP address

		// Replace with your JSON payload
		const data = {
			shovel_id: "your_shovel_id",
			status: "active",
		};

		try {
			const response = await fetch(url, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(data),
			});

			if (response.ok) {
				console.log("POST request successful");
			} else {
				console.error("POST request failed");
			}
		} catch (error) {
			console.error("Error during POST request:", error);
		}
	};

	// Call the function

	const handleResetMacAddress = async () => {
		try {
			const response = await axios.post("http://192.168.4.1/resetMacAddress");
			console.log(response.data);
			Alert.alert("Success", "MAC address reset requested");
		} catch (error) {
			console.error("Error:", error.message);
			Alert.alert("Error", "Failed to reset MAC address");
		}
	};

	return (
		<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
			<Button title="Reset MAC Address" onPress={sendPostRequest} />
		</View>
	);
};

export default ResetButton;
