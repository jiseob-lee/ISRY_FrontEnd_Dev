/************************************************
 * @파일명 : MemberJoinApprove1.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 3. 8. 오후 4:17:08
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.8.5. Cha.Yoon.Hee 디자인 수정]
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
 * 데이터 저장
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

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
        }
    
    }, initValue);
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    util.DataMap.setValue(app, "dmSearch", "APPLY_START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmSearch", "APPLY_END_DATE", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);    
    
    util.Control.redraw(app, "grpSearch");        
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
			
			var dmSearch = app.lookup("dmSearch");
			
			dmSearch.setValue("SEARCH_TYPE", "ID");
			dmSearch.setValue("SEARCH_VALUE", "");
//			dmSearch.setValue("APPLY_START_DATE", "");
//			dmSearch.setValue("APPLY_END_DATE", "");
			dmSearch.setValue("USER_TYPE", "");
			dmSearch.setValue("USER_ID_USE_SE_CD", "1");
			
			util.Control.redraw(app, ["grpSearch"]);
			
			filterList();
			
			util.Msg.notify(app, "INF-M001");
		}
	});
	
}

function filterList() {
	
	return;
	
	var dsList = app.lookup("dsList");
	
	dsList.clearFilter();
	
	var condition = "";
	
	var dmSearch = app.lookup("dmSearch");
	
	if (dmSearch.getValue("SEARCH_TYPE") == "ID") {
		if (dmSearch.getValue("SEARCH_VALUE") != null && dmSearch.getValue("SEARCH_VALUE") != "") {
			condition = "USER_ID *= '" + dmSearch.getValue("SEARCH_VALUE") + "'";
		}
	} else if (dmSearch.getValue("SEARCH_TYPE") == "NAME") {
		if (dmSearch.getValue("SEARCH_VALUE") != null && dmSearch.getValue("SEARCH_VALUE") != "") {
			condition = "USER_NM *= '" + dmSearch.getValue("SEARCH_VALUE") + "'";
		}
	}
	
	if (dmSearch.getValue("APPLY_START_DATE") != null && dmSearch.getValue("APPLY_START_DATE") != "") {
		if (condition == "") {
			condition = "JOIN_APLY_DT >= '" + dmSearch.getValue("APPLY_START_DATE") + "'";
		} else {
			condition += " and JOIN_APLY_DT >= '" + dmSearch.getValue("APPLY_START_DATE") + "'";
		}
	}
	
	if (dmSearch.getValue("APPLY_END_DATE") != null && dmSearch.getValue("APPLY_END_DATE") != "") {
		if (condition == "") {
			condition = "JOIN_APLY_DT <= '" + dmSearch.getValue("APPLY_END_DATE") + "'";
		} else {
			condition += " and JOIN_APLY_DT <= '" + dmSearch.getValue("APPLY_END_DATE") + "'";
		}
	}
	
	if (dmSearch.getValue("USER_TYPE") != null && dmSearch.getValue("USER_TYPE") != "") {
		if (condition == "") {
			condition = "USER_TYPE == '" + dmSearch.getValue("USER_TYPE") + "'";
		} else {
			condition += " and USER_TYPE == '" + dmSearch.getValue("USER_TYPE") + "'";
		}
	}
	
	if (dmSearch.getValue("USER_ID_USE_SE_CD") != null && dmSearch.getValue("USER_ID_USE_SE_CD") != "") {
		if (condition == "") {
			condition = "USER_ID_USE_SE_CD == '" + dmSearch.getValue("USER_ID_USE_SE_CD") + "'";
		} else {
			condition += " and USER_ID_USE_SE_CD == '" + dmSearch.getValue("USER_ID_USE_SE_CD") + "'";
		}
	}
	
	//console.log("dmSearch", dmSearch);
	//console.log("condition", condition);
	
	if (condition == "") {
	   dsList.clearFilter();
	} else {
	   dsList.setFilter(condition);
	}
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e){
	var btnSearch = e.control;
	
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageRowCount", "20");
    dmPage.setValue("pageNo", "1");
    
    util.Control.redraw(app, ["comPageIndex1"]);
    
    var comPageIndex1 = app.lookup("comPageIndex1");
    comPageIndex1.redraw();
    
	util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            filterList();
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick2(e){
	var btnReset = e.control;

	var dmSearch = app.lookup("dmSearch");
	
	dmSearch.setValue("SEARCH_TYPE", "ID");
	dmSearch.setValue("SEARCH_VALUE", "");
	dmSearch.setValue("APPLY_START_DATE", "");
	dmSearch.setValue("APPLY_END_DATE", "");
	dmSearch.setValue("USER_TYPE", "");
	dmSearch.setValue("USER_ID_USE_SE_CD", "1");
	
	util.Control.redraw(app, ["grpSearch"]);
	
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            filterList();
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
	var comPageIndex1 = e.control;
	
	util.Submit.send(app, "subList", function(pbSuccess) {
		if (pbSuccess) {
			filterList();
            util.Msg.notify(app, "INF-M001");
		}
	});
}

/*
 * "반려" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
	var btnSave = e.control;
	
	var grdList = app.lookup("grdList");
	
	var dsList = app.lookup("dsList");
	
	var userId = dsList.getRow(grdList.getSelectedRowIndex()).getValue("USER_ID");	
	var userName = dsList.getRow(grdList.getSelectedRowIndex()).getValue("USER_NM");
	var userIdUseSeCd = dsList.getRow(grdList.getSelectedRowIndex()).getValue("USER_ID_USE_SE_CD");
	
	var initValue = { "USER_ID" : userId, "USER_NAME" : userName };


    if (ValueUtil.isNull(initValue["USER_ID"])) {
        util.Msg.alert(app, "사용자를 선택해주시기 바랍니다.");
        return;
    }
    

	if (userIdUseSeCd == "1") {
		
	    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JoinGiveBackReason", "회원 가입 반려 사유 입력" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
	        
	        /*
	         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
	         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
	         */
	        /**@type cpr.controls.Dialog*/
	        var dialog = e.control;
	        var returnValue = dialog.returnValue;
	        
	        /*
	         * returnValue 처리
	         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
	         */
	        if (!ValueUtil.isNull(returnValue)) {
	            doList("save");
	        }
            	    
	    }, initValue);
	    
	} else {
		util.Msg.alert(app, "사용자가 '신청' 상태가 아닙니다.");
	}
}


/*
 * "승인" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnRevise = e.control;

    var grdList = app.lookup("grdList");
    var dsList = app.lookup("dsList");
    var userId = dsList.getRow(grdList.getSelectedRowIndex()).getValue("USER_ID");  
    var userName = dsList.getRow(grdList.getSelectedRowIndex()).getValue("USER_NM");
    var userIdUseSeCd = dsList.getRow(grdList.getSelectedRowIndex()).getValue("USER_ID_USE_SE_CD");
    
    if (ValueUtil.isNull(userId)) {
        util.Msg.alert(app, "사용자를 선택해주시기 바랍니다.");
        return;
    }
    
    if (userIdUseSeCd == "2") {
        util.Msg.alert(app, "이미 승인 상태입니다.");
        return;
    }
    
    var userType = dsList.getRow(grdList.getSelectedRowIndex()).getValue("USER_TYPE");
    console.log("=== 회원유형: " + userType);
    
    var dmUserJoin = app.lookup("dmUserJoin");
    dmUserJoin.setValue("USER_ID", userId);
    dmUserJoin.setValue("USER_NAME", userName);
    dmUserJoin.setValue("USER_ID_USE_SE_CD", "2");
    
    // 종사자 회원승인 팝업 표시
    if (userType == "WORKER") {
        var enfsnNo = dsList.getRow(grdList.getSelectedRowIndex()).getValue("ENFSN_NO");
        
        dmUserJoin.setValue("ENFSN_NO", enfsnNo);
        
        var appId = "app/itgcms/sysmgmt/05_user/JoinApproveConfirm";
    
        //팝업 호출 파라메터
        var initValue = { 
            "userId" : userId
        };
        
        util.Dialog.open(app, appId, "회원 가입 승인", 720, 350, function(/*cpr.events.CUIEvent*/ e){
            
            /*
             * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
             * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
             */        
            /**@type cpr.controls.Dialog*/
            var dialog = e.control;
            var returnValue = dialog.returnValue;
            
            /*
             * returnValue 처리
             * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
             */
            if(!ValueUtil.isNull(returnValue)){
                if (returnValue instanceof cpr.data.DataMap) {
                    // 소속기관번호 설정
                    var ogdpInstNoVal = returnValue.getValue("OGDP_INST_NO");
                    console.log("ogdpInstNoVal: " + ogdpInstNoVal);
                    dmUserJoin.setValue("OGDP_INST_NO", ogdpInstNoVal);
                    
                    // 그룹권한구분코드 설정
                    var groupAuthrtCdVal = returnValue.getValue("GROUP_AUTHRT_SE_CD");
                    console.log("groupAuthrtCdVal: " + groupAuthrtCdVal);
                    dmUserJoin.setValue("GROUP_AUTHRT_SE_CD", groupAuthrtCdVal);
                    
                    // 권한구분코드 설정
                    var authrtCdVal = returnValue.getValue("AUTHRT_SE_CD"); 
                    console.log("authrtCdVal: " + authrtCdVal);
                    dmUserJoin.setValue("AUTHRT_SE_CD", authrtCdVal);
                    
                    // 사용자 승인 처리
                    util.Submit.send(app, "subSave", function(pbSuccess) {
                        if (pbSuccess) {
                            var subSave = app.lookup("subSave");
                            var resultYn = subSave.getMetadata("RESULT_OK");
                            var resultMsg = "";
                            if (resultYn == "N") {
                                resultMsg = subSave.getMetadata("RESULT_MSG");
                            } else {
                                resultMsg = "승인되었습니다.";
                            }
                            
                            util.Msg.alert(app, resultMsg, null, function(){
                                doList("save");
                            });
                        }
                    });
                }
            }
        }, initValue);
    } else {
        // 기타 회원 유형은 기존 로직으로 처리
        dmUserJoin.setValue("GROUP_AUTHRT_SE_CD", "900");  // 일반
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "승인되었습니다.", null, function(){
                    doList("save");
                });
            }
        });
    }
}


/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDelete = e.control;
    
    if (confirm("삭제하시겠습니까?")) {
        
        var grdList = app.lookup("grdList");
        var dsList = app.lookup("dsList");
        var userId = dsList.getRow(grdList.getSelectedRowIndex()).getValue("USER_ID");  
        var userName = dsList.getRow(grdList.getSelectedRowIndex()).getValue("USER_NM");
        
        if (ValueUtil.isNull(userId)) {
            util.Msg.alert(app, "사용자를 선택해주시기 바랍니다.");
            return;
        }
        
        var dmUserJoin = app.lookup("dmUserJoin");
        dmUserJoin.setValue("USER_ID", userId);
        dmUserJoin.setValue("USER_NAME", userName);
        dmUserJoin.setValue("USER_ID_USE_SE_CD", "5");
        
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "삭제되었습니다.", null, function(){
					 doList("save");
				 });
            }
        });
    }
}


/*
 * "사용중지" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnRestore = e.control;

    var grdList = app.lookup("grdList");
    var dsList = app.lookup("dsList");
    var userId = dsList.getRow(grdList.getSelectedRowIndex()).getValue("USER_ID");  
    var userName = dsList.getRow(grdList.getSelectedRowIndex()).getValue("USER_NM");
    
    if (ValueUtil.isNull(userId)) {
        util.Msg.alert(app, "사용자를 선택해주시기 바랍니다.");
        return;
    }
    
    var dmUserJoin = app.lookup("dmUserJoin");
    dmUserJoin.setValue("USER_ID", userId);
    dmUserJoin.setValue("USER_NAME", userName);
    dmUserJoin.setValue("USER_ID_USE_SE_CD", "4");
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "사용중지되었습니다.", null, function(){
				 doList("save");
			 });
        }
    });
}

/*
 * 버튼(btnDetail)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDetailClick(e){
    var btnDetail = e.control;
    
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.setValue("SEARCH_TYPE", "ID");
    dmSearch.setValue("SEARCH_VALUE", "");
    dmSearch.setValue("APPLY_START_DATE", "");
    dmSearch.setValue("APPLY_END_DATE", "");
    dmSearch.setValue("USER_TYPE", "");
    dmSearch.setValue("USER_ID_USE_SE_CD", "1");
    dmSearch.setValue("UNT_TASKWK_SE_CD", "");
    dmSearch.setValue("INST_NM", "");
    
    util.Control.redraw(app, ["grpSearch"]);
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            filterList();
            util.Msg.notify(app, "INF-M001");
        }
    });
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var grdList = app.lookup("grdList");
    
    /*2023-01-19 YouMinsang 스크립트 오류로인한 개선처리*/
   
    var id = grdList.getSelectedRow().getValue("USER_ID");
    var userTypeNm = grdList.getSelectedRow().getValue("USER_TYPE_NM");
    var dsList = app.lookup("dsList");
     
    var selList = dsList.findFirstRow("USER_ID == '" + id +"' && USER_TYPE_NM == '" + userTypeNm +"'");
    
    if(selList){
        selList = selList.getRowData();    
            
    } else {
        util.Msg.alert(app, "해당 회원에 대한 정보가 없습니다.");
        return false;
    }
        
    var userType = "";
    if (selList["USER_TYPE"] == "WORKER") {
        userType = "WORKER";
    } else if (selList["USER_TYPE"] == "INSTITUTE") {
        userType = "INSTITUTE";
    } else if (selList["USER_TYPE"] == "YOUTH") {
        userType = "YOUTH";
    } else if (selList["USER_TYPE"] == "GUARDIAN") {
        userType = "GUARDIAN";
    }
    
    var initValue = {userType : userType, userId : id};
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberView2", "회원 상세 조회" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            doList("save");
        }
                
    }, initValue);
        
    
}
