/************************************************
 * @파일명 : MemberInfoModifyPassword.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 22. 오후 8:19:27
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

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    //app.lookup("ipb11").focus();
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
        	
        	var ipb11 = app.lookup("ipb11");
        	ipb11.focus();
        	
            util.Control.redraw(app, ["opt9"]);
        }
    });    
}


/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb11Keydown(e){
	var ipb11 = e.control;
	
    if (e.keyCode == 13) {
        
        var btn1 = app.lookup("btnConfirm");
        btn1.click();
    }
}

/*
 * "확인" 버튼(btnConfirm)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnConfirmClick(e){
    var btnConfirm = e.control;
    
    var dmUserInfo = app.lookup("dmUserInfo");
    dmUserInfo.setValue("USER_PW", btoa(app.lookup("ipb11").value));
    
    util.Submit.send(app, "subCheck", function(pbSuccess) {
        if (pbSuccess) {
            
            var subCheck = app.lookup("subCheck");
            //var appId = subCheck.getMetadata("uri");
            var msg = subCheck.getMetadata("msg");
                        
            if (msg != null) {
                util.Msg.alert(app, msg);
            } else {
                
                app.getHost().returnValue = "1";
                
                app.close();
            }
            
        }
    });
}

/*
 * "취소" 버튼(btnCancle)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCancleClick(e){
    var btnCancle = e.control;
    
    app.close(false);
}

/*
 * 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close(false);
}
