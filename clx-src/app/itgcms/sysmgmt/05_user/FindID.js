/************************************************
 * @파일명 : FindID.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 3. 8. 오후 3:34:45
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e) {
    var rdb1 = e.control;
    
    if (rdb1.value == "phone") {
        app.lookup("ipb4").placeholder = "휴대전화 번호";
        
    } else {
        app.lookup("ipb4").placeholder = "이메일 주소";
    }
}

/*
 * 아웃풋(close)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onCloseClick(e) {
    var close = e.control;
    
    app.close();
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {    
    app.lookup("btnConfirm").focus();
}

/*
 * "확인" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(e) {
    var button = e.control;
    
    var rdb1 = app.lookup("rdb1");
    var ipb4 = app.lookup("ipb4");
    var dmParam = app.lookup("dmParam");
    if (rdb1.value == "phone") {
        //util.Msg.alert(app, "현재는 휴대폰 SMS 발송이 되지 않습니다.");
        //return;
        dmParam.setValue("phone", ipb4.value);
    } else if (rdb1.value == "email") {
        dmParam.setValue("email", ipb4.value);
    }
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            var dmMsg = app.lookup("dmMsg");
            if (dmMsg.getValue("resultCode") == "1") {
                util.Msg.alert(app, dmMsg.getValue("msg"));
            } else {
                util.Msg.alert(app, dmMsg.getValue("msg"));
            }
        }
    });
}

/*
 * 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close();
}
