// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract VRFCoordinatorV2Mock {
    uint96 public immutable BASE_FEE;
    uint96 public immutable GAS_PRICE_LINK;
    uint256 private s_currentSubId;

    mapping(uint256 => Subscription) private s_subscriptions;
    mapping(uint256 => address) private s_consumers;
    uint256 private s_requestCount;

    struct Subscription {
        uint96 balance;
        address owner;
        address[] consumers;
    }

    event SubscriptionCreated(uint256 indexed subId, address owner);
    event SubscriptionFunded(uint256 indexed subId, uint256 oldBalance, uint256 newBalance);
    event SubscriptionConsumerAdded(uint256 indexed subId, address consumer);
    event RandomWordsRequested(
        bytes32 indexed keyHash,
        uint256 requestId,
        uint256 preSeed,
        uint256 indexed subId,
        uint16 minimumRequestConfirmations,
        uint32 callbackGasLimit,
        uint32 numWords,
        address indexed sender
    );

    constructor(uint96 _baseFee, uint96 _gasPriceLink) {
        BASE_FEE = _baseFee;
        GAS_PRICE_LINK = _gasPriceLink;
    }

    function createSubscription() external returns (uint256) {
        s_currentSubId++;
        s_subscriptions[s_currentSubId].owner = msg.sender;
        emit SubscriptionCreated(s_currentSubId, msg.sender);
        return s_currentSubId;
    }

    function fundSubscription(uint256 subId, uint96 amount) external {
        Subscription storage sub = s_subscriptions[subId];
        uint96 oldBalance = sub.balance;
        sub.balance += amount;
        emit SubscriptionFunded(subId, oldBalance, sub.balance);
    }

    function addConsumer(uint256 subId, address consumer) external {
        s_subscriptions[subId].consumers.push(consumer);
        s_consumers[s_requestCount] = consumer;
        emit SubscriptionConsumerAdded(subId, consumer);
    }

    function requestRandomWords(
        bytes32 keyHash,
        uint256 subId,
        uint16 minimumRequestConfirmations,
        uint32 callbackGasLimit,
        uint32 numWords
    ) external returns (uint256) {
        s_requestCount++;
        emit RandomWordsRequested(
            keyHash,
            s_requestCount,
            0,
            subId,
            minimumRequestConfirmations,
            callbackGasLimit,
            numWords,
            msg.sender
        );
        return s_requestCount;
    }

    function fulfillRandomWords(uint256 requestId, address consumer) external {
        uint256[] memory randomWords = new uint256[](1);
        randomWords[0] = uint256(keccak256(abi.encodePacked(block.timestamp, block.prevrandao, requestId)));

        (bool success, ) = consumer.call(
            abi.encodeWithSignature("rawFulfillRandomWords(uint256,uint256[])", requestId, randomWords)
        );
        require(success, "Callback failed");
    }

    function getSubscription(uint256 subId) external view returns (
        uint96 balance,
        uint64 reqCount,
        address owner,
        address[] memory consumers
    ) {
        Subscription storage sub = s_subscriptions[subId];
        return (sub.balance, 0, sub.owner, sub.consumers);
    }
}
