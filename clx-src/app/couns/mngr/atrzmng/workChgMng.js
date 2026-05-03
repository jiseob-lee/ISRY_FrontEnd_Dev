/************************************************
 * @파일명 : workChgMng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 26. 오전 10:40:01
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * -[2022. 6. 7, Kim MyeongHee] 디자인
 * -[2022. 7. 27, Kim MyeongHee] 디자인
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
	//app.lookup("dmPage").setValue("pageNo", 1);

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
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmbOgdpInstNO");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		    
		    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
		    
		    if (findDeptList.length > 0) {
		        dmSearch.setValue("DEPT_CD", userDeptCd);
		    } else {
		        vcDeptCombo.selectItem(0);
		    }
		    
		    dmSearch.setValue("BGNG_YMD", moment().format("YYYYMM01"));
		    dmSearch.setValue("END_YMD", moment().format("YYYYMMDD"));
		    
		    util.Control.redraw(app, "grpSearch");
		    
//			doList();
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
		}
	});
	
}

/*
 * 라디오 버튼에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
function onRdb1Dblclick(e){
    var rdb1 = e.control;
    
    rdb1.clearSelection();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}

	// 조회조건 유효성 체크
	if(!util.validate(app, "cmbOgdpInstNO")) return false;
	
	var value = app.lookup("ipbSrchCnd").value;
    var chkValue = app.lookup("rdb1").value;
//    console.log("입력값::"+value+"//체크박스::"+chkValue);
    
    if(chkValue != null && chkValue != ""){
        if(value.trim().length == 0 && chkValue.length > 0){
            util.Msg.alert(app, "검색어를 입력하세요.", null, function(){
                app.lookup("ipbSrchCnd").focus();
            });
            return false;
        }
        
    } else {
        if(value.length > 0){
            util.Msg.alert(app, "검색 구분을 선택해주세요.", null, function(){
                app.lookup("rdb1").focus();
            });
            return false;
        }
        
    }
        
	app.lookup("dmPage").setValue("pageNo", 1);
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmbOgdpInstNO");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    dmSearch.reset();
    
    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
    
    if (findDeptList.length > 0) {
        dmSearch.setValue("DEPT_CD", userDeptCd);
    } else {
        vcDeptCombo.selectItem(0);
    }

    dmSearch.setValue("BGNG_YMD", moment().format("YYYYMM01"));
    dmSearch.setValue("END_YMD", moment().format("YYYYMMDD"));		
    
	util.Control.redraw(app, 'grpSearch');
}


/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    var voRowData = app.lookup("grdList").getSelectedRow().getRowData();
    var param = {
     	selectedRowData : voRowData
     }
    util.Dialog.open(app, "app/couns/mngr/atrzmng/workChgMng_dtl", "근무변경 상세페이지", 800, 600, function(/* cpr.events.CUIEvent */ e){
        
        /** @type cpr.controls.Dialog */
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        var eventType = returnValue.type;
        
        console.log("type ::: " + eventType);
        
        if (eventType == 'update') {
            
            doList('save');
            
        } else {
            
        }
        
    },param);
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e){
	var comPageIndex = e.control;
	doList();
}

/*
 * "일괄승인" 버튼(btnAprvAll)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAprvAllClick(e){
	var btnAprvAll = e.control;
	util.Submit.send(app, "subAprvAll", function(pbSuccess) {
		if (pbSuccess) {
			var retVal = app.lookup("subAprvAll").getMetadata("MSG");
			console.log("retVal == " + retVal);
			if(retVal=='1'){
				//성공
				util.Msg.alert(app, "근무변경 일괄승인을 하였습니다", null, null, '일괄승인 안내');
				doList("save");
			} else if (retVal == '0'){
			    // 일괄승인할 데이터 X
			    util.Msg.alert(app, "일괄승인할 데이터가 없습니다.\n기간을 다시 선택해주세요.", null, null, "일괄승인 안내");
			} else {
				//실패
				util.Msg.alert(app, "근무변경 일괄승인을 실패하였습니다", null, null, '일괄승인 안내');
			}
		}
	});
}

/*
 * "일괄문자발송" 버튼(btnMsgAll)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnMsgAllClick(e){
	var btnMsgAll = e.control;
	util.Submit.send(app, "subSmsAll", function(pbSuccess) {
		if (pbSuccess) {
		    var retVal = app.lookup("subSmsAll").getMetadata("retVal");
		    var demandVal = app.lookup("subSmsAll").getMetadata("demandVal");
		    var targetVal = app.lookup("subSmsAll").getMetadata("targetVal");
		    console.log("retVal == " + retVal);
		    console.log("demandVal == " + demandVal);
		    console.log("targetVal == " + targetVal);
			if(retVal == '1'){
				//성공
				util.Msg.alert(app, "일괄문자 발송을 하였습니다", null, null, '문자 안내');
				doList("save");
			} else if (retVal == '0') {
			    // 일괄문자발송 데이터 X
			    util.Msg.alert(app, "문자발송할 데이터가 없습니다.\n기간을 다시 선택해주세요.", null, null, "문자 안내");
			} else if (retVal == '-1') {
				//실패
				util.Msg.alert(app, "일괄문자 발송을 실패하였습니다", null, null, '문자 안내');
			} else {
			    // 문자 실패 건수가 존재
			    util.Msg.alert(app, "변경요청자 " + demandVal + "건 과 변경대상자 " + targetVal + "건을 제외한 문자 발송을 하였습니다.", null, null, "문자 안내");
			    doList("save");
			}
			
		}
	});
}
