/************************************************
 * @파일명 : DisconnectUser.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 3. 29. 오후 4:47:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.8.2. Cha.Yoon.Hee 디자인 수정]
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else if (psStatus == "none") {} else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    onBtnSearchClear(e);
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            app.lookup("cmb1").focus();
        }
    });
    
}

/*
 * "차단하기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    var grd1 = app.lookup("grd1");
    var selectedRow = grd1.getSelectedRow();
    //alert(selectedRow.getValue("USER_ID"));
    
    if (selectedRow.getValue("DISCONNECT_YN") == "Y") {
        util.Msg.alert(app, "이미 차단되어 있습니다.");
        return;
    }
    
    var msg = selectedRow.getValue("USER_ID") + " (" + selectedRow.getValue("USER_NM") + ") 사용자를 접속 차단하시겠습니까?"
    
    if (confirm(msg)) {
        
        util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/DisconnectUserReason", "사용자 접속 차단 사유 입력", 400, 200, function(e) {
            
            var dialog = e.control;
            
            if (dialog.returnValue != null && dialog.returnValue != "") {            
            
                //console.log("dialog.returnValue", dialog.returnValue);
                
                var code = dialog.returnValue.substring(0, 2);
                var reason = dialog.returnValue.substring(2);
                
                //console.log("code", code);
                //console.log("reason", reason);
                
                //return;
                
                var dmParam = app.lookup("dmParam");
                
                dmParam.setValue("DISCONNECT_CODE", code);
                dmParam.setValue("DISCONNECT_REASON", reason);
                
                dmParam.setValue("USER_ID", selectedRow.getValue("USER_ID"));
                dmParam.setValue("DISCONNECT_YN", "Y");
                
                util.Submit.send(app, "subSave", function(pbSuccess) {
                    if (pbSuccess) {
                        util.Msg.alert(app, "접속 차단되었습니다.", null, function(){
                             util.Submit.send(app, "subList", function(pbSuccess) {
                                if (pbSuccess) {
                                        
                                }
                            });
                        });
                    }
                });
            }
            
        }, {"orgCode" : "orgCode"});
        
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e) {
    var btnSearch = e.control;
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageNo", 1);
    
    util.Control.redraw(app, ["comPageIndex1"]);
    
    doList("none");
}

/*
 * "차단 해제" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var btn2 = e.control;
    
    var grd1 = app.lookup("grd1");
    var selectedRow = grd1.getSelectedRow();
    //alert(selectedRow.getValue("USER_ID"));
    
    if (selectedRow.getValue("DISCONNECT_YN") == "N") {
        util.Msg.alert(app, "이미 차단 해제되어 있습니다.");
        return;
    }
    
    var msg = selectedRow.getValue("USER_ID") + " (" + selectedRow.getValue("USER_NM") + ") 사용자를 접속 차단 해제하시겠습니까?"
    
    if (confirm(msg)) {
        
        var dmParam = app.lookup("dmParam");

        dmParam.setValue("DISCONNECT_CODE", "");
        dmParam.setValue("DISCONNECT_REASON", "");
        
        dmParam.setValue("USER_ID", selectedRow.getValue("USER_ID"));
        dmParam.setValue("DISCONNECT_YN", "N");
        
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "접속 차단 해제되었습니다.", null, function(){
					 util.Submit.send(app, "subList", function(pbSuccess) {
							if (pbSuccess) {
								
							}
						});
				 });
            }
        });
    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    var dmSearch = app.lookup("dmSearch");
    dmSearch.reset();
    dmSearch.setValue("LAST_LOGIN_FROM", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    dmSearch.setValue("LAST_LOGIN_TO", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    app.lookup("cmb1").focus();
    
    util.Control.redraw(app, ["grpSearchContents"]);
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange2(e) {
    var comPageIndex1 = e.control;
    
    doList();
    
}

/*
 * 그룹에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onGrpSearchContentsKeydown(e) {
    var grpSearchContents = e.control;
    
    if (e.keyCode == cpr.events.KeyCode.ENTER) {
        doList();
    }
    
}