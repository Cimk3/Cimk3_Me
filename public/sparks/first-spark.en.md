One way to make sense of a network is to look at five layers. From the top down, they’re the application, transport, network, data link and physical layers. Each has a job to do and relies on the layer below it for part of the work.

- **Application.** Applications need to agree on what they can ask each other for and how to phrase it. A browser uses HTTP to request a page and DNS to look up a domain name.
- **Transport.** Port numbers help direct data to the right process. TCP delivers a reliable, ordered stream of bytes. UDP sends individual datagrams with no guarantee that they’ll arrive, or in what order.
- **Network.** IP addresses identify the endpoints. Routers forward packets one hop at a time, carrying them across networks.
- **Data link.** This layer groups data into frames for the trip between neighbouring nodes. Both Ethernet and Wi-Fi work at this layer.
- **Physical.** Bits travel through a medium as electrical signals, pulses of light or radio waves.

Take an HTTP request sent over TCP. The browser writes the request and hands it to TCP. The network layer adds the IP information, the data link layer wraps the packet in a frame and the physical layer sends the signals. At the other end, the receiver works back up the layers until the request reaches the right application.

This five-layer model is a common way to teach networking. TCP belongs at the transport layer. You may also come across a four-layer TCP/IP model, which treats the bottom two layers as one.

Further reading — [Computer Systems Fundamentals — The TCP/IP Internet Model](https://opencsf.org/Books/csf/html/FiveLayer.html).
