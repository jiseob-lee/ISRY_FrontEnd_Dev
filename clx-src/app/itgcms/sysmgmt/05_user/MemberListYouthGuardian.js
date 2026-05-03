/************************************************
 * @파일명 : MemberListYouth.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 11. 오후 4:18:09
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
	if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdList")) return false;
	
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
	
    
    util.Submit.send(app, "subOnloadPersonal", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmUserInfo = app.lookup("dmUserInfo");
            
            if (dmUserInfo.getValue("PERSONAL_INFO_RIGHTS") == "1") {
                
                // 화면 구성시 필요한 데이터 조회
                util.Submit.send(app, "subOnload", function(pbSuccess) {
                    if (pbSuccess) {
                        
                        //app.lookup("cmb2").value = "Youth";
                        
                        util.Control.redraw(app, ["grpSearchContents"]);
                    }
                });
            
            } else {
                
                var initValue = "";
                
                util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberInfoModifyPassword", "비밀번호 재확인" , 800, 360, function(/*cpr.events.CUIEvent*/ e) {
                    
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
                        if (returnValue == "1") {
                            //alert("성공");
                            
                            var dmSearch = app.lookup("dmSearch");
                            dmSearch.clear();
                            
                            // 화면 구성시 필요한 데이터 조회
                            util.Submit.send(app, "subOnload", function(pbSuccess) {
                                if (pbSuccess) {
                                    
                                    //app.lookup("cmb2").value = "Youth";
                                    
                                    util.Control.redraw(app, ["grpSearchContents"]);
                                }
                            });
                
                        }
                        //personalInfoRights
                    }
                           
                }, initValue);
                
            }
        }
    });
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdList", "CRM")) {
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
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e){
	var btnSearch = e.control;
	
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageNo", 1);
    dmPage.setValue("pageRowCount", 20);
    
    util.Control.redraw(app, ["comPageIndex1"]);
    
	doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
	var btnSearch = e.control;
	
	var dmSearch = app.lookup("dmSearch");
	dmSearch.clear();
	
	util.Control.redraw(app, ["grpSearchContents"]);
}

/*
 * "청소년 등록" 버튼(btnSave3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave3Click2(e){
	var btnSave3 = e.control;
	
    var initValue = {"PERSON" : "YOUTH"};
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberManageYouthGuardian", "청소년 등록" , 1000, 560, function(/*cpr.events.CUIEvent*/ e) {
        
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
            
        }
        
        doList("save");
               
    }, initValue);
    
}

/*
 * "보호자 등록" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick2(e){
	var btnSave = e.control;
	
    var initValue = {"PERSON" : "GUARDIAN"};
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberManageYouthGuardian", "보호자 등록" , 1000, 560, function(/*cpr.events.CUIEvent*/ e) {
        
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
            
        }
        
        doList("save");
               
    }, initValue);
    
}

/*
 * "수정" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave2Click(e){
	var btnSave2 = e.control;
	
	var grdList = app.lookup("grdList");
	
	if (grdList.getSelectedRowIndex() == -1) {
		util.Msg.alert(app, "행을 선택해주시기 바랍니다.");
		return;
	}
	
    var rowData = grdList.getDataRow(grdList.getSelectedRowIndex()).getRowData();
    
    var title = "";
    var person = "";
    
    if (rowData["YNGBGS_PRTCR_SE_CD"] == "Y") {
    	title = "청소년 정보 수정";
    	person = "YOUTH";
    } else if (rowData["YNGBGS_PRTCR_SE_CD"] == "G") {
    	title = "보호자 정보 수정";
    	person = "GARDIAN";
    } else {
    	title = "청소년 정보 수정";
    	person = "YOUTH";
    }
    
    var initValue = { "rowData" : rowData, "PERSON" : person };
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberManageYouthGuardian", title , 1000, 560, function(/*cpr.events.CUIEvent*/ e) {
        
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
            
        }
        
        doList("save");
               
    }, initValue);
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}

/*
 * 버튼(btnDetail)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDetailClick(e){
    var btnDetail = e.control;

    var grdList = app.lookup("grdList");
    var rowData = grdList.getDataRow(grdList.getSelectedRowIndex()).getRowData();
    var initValue = { "rowData" : rowData, "readOnly" :  "1" };
    
    var title = "";
    if (rowData["YNGBGS_PRTCR_SE_CD"] == "Y") {
    	title = "청소년 상세";
    } else if (rowData["YNGBGS_PRTCR_SE_CD"] == "G") {
    	title = "보호자 상세";
    }
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberManageYouthGuardian", title , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    //var grdList = app.lookup("grdList");
    var rowData = grdList.getDataRow(grdList.getSelectedRowIndex()).getRowData();
    var initValue = { "rowData" : rowData, "readOnly" :  "1" };
    
    var title = "";
    if (rowData["YNGBGS_PRTCR_SE_CD"] == "Y") {
        title = "청소년 상세";
    } else if (rowData["YNGBGS_PRTCR_SE_CD"] == "G") {
        title = "보호자 상세";
    }
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberManageYouthGuardian", title , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
