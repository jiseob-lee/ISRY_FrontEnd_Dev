/************************************************
 * @파일명 : vacAprvMng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 26. 오후 2:12:13
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * -[2022. 6. 7, Kim MyeongHee] 디자인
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
    var vcDeptCombo = app.lookup("cmbOgdpInstNo");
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
		    
		    dmSearch.setValue("BGNG_YMD", moment().format("YYYY0101"));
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
function onCbgCnsltntDblclick(e){
    var cbgCnsltnt = e.control;
    
    cbgCnsltnt.clearSelection();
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
//	if(!util.validate(app, "grpSearch")) return false;

    var value = app.lookup("ipbSrch").value;
    var chkValue = app.lookup("cbgCnsltnt").value;
//    console.log("입력값::"+value+"//체크박스::"+chkValue);
    
    if(chkValue != null && chkValue != ""){
        if(value.trim().length == 0 && chkValue.length > 0){
            util.Msg.alert(app, "검색어를 입력해주세요.", null, function(){
                app.lookup("ipbSrch").focus();
            });
            return false;
        }
        
    } else {
        if(value.length > 0){
            util.Msg.alert(app, "검색 구분을 선택해주세요.", null, function(){
                app.lookup("cbgCnsltnt").focus();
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
    var vcDeptCombo = app.lookup("cmbOgdpInstNo");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    dmSearch.reset();
    
    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
    
    if (findDeptList.length > 0) {
        dmSearch.setValue("DEPT_CD", userDeptCd);
    } else {
        vcDeptCombo.selectItem(0);
    }
    
    app.lookup("cmbVcatnSeCd3").selectItem(0); // 휴가유형
    app.lookup("cmbAprvSttsSeCd3").selectItem(0); // 승인상태
    
    dmSearch.setValue("BGNG_YMD", moment().format("YYYY0101"));
    dmSearch.setValue("END_YMD", moment().format("YYYYMMDD"));
    
    util.Control.redraw(app, 'grpSearch');
}

/*
 * "일괄승인" 버튼(btnAdd3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd3Click(e){
    
	var btnAdd3 = e.control;
	
	// 승인상태가 \'대기\'인 휴가자에 대해 일괄 승인을 하시겠습니까?\n[신청구분 = \'휴가신청\'인 한해서 승인 처리됩니다.]
	util.Msg.confirm(app, "일괄 승인을 하시겠습니까?\n[신청구분 = \'휴가신청\'인 한해서 승인 처리됩니다.]", null, function(){
		//alert("처리 진행");
		util.Submit.send(app, "subAprvAll", function(pbSuccess){
            if(pbSuccess){
                var returnVal = app.lookup("subAprvAll").getMetadata("returnVal");
                console.log("returnVal == " + returnVal);
                
                if (returnVal == '1'){
                    // 성공
                    util.Msg.alert(app, "일괄승인을 하였습니다.", null, null, "일괄승인 안내");
                } else if (returnVal == '0') {
                    // 일괄승인할 데이터 X
                    util.Msg.alert(app, "일괄승인할 데이터가 없습니다.\n기간을 다시 선택해주세요.", null, null, "일괄승인 안내");
                } else {
                    // 실패
                    util.Msg.alert(app, "일괄승인을 실패하였습니다.", null, null, "일괄승인 안내");
                }
                doList();
            }
        });
	}, function(){
		return;
	}, "일괄승인");
}

/*
 * "휴가일정 가져오기" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click(e){
	var btnAdd2 = e.control;
	
	util.Submit.send(app, "subBatch", function(pbSuccess){
		if(pbSuccess){
            var subBatch = app.lookup("subBatch");
            var resultYn = subBatch.getMetadata("RESULT_OK");
            var resultMsg = "";
            if (resultYn == "N") {
//                resultMsg = subBatch.getMetadata("RESULT_MSG");
                resultMsg = "휴가일정 가져오기를 실패하였습니다.";
                util.Msg.alert(app, resultMsg, null, null, "휴가일정 가져오기 실패");
            } else {
                doList();
            }
		}
	});
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
     var voRowData = app.lookup("grdList").getSelectedRow().getRowData();
    var param = {
        selectedRowData : voRowData
     }
    util.Dialog.open(app, "app/couns/mngr/atrzmng/vacAprvMng_dtl", "휴가신청 상세내역", 800, 500, function(){
        doList();
    },param);
    
}

/*
 * "일괄문자발송" 버튼(btnAdd4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd4Click(e){
    var btnAdd4 = e.control;
    
    util.Submit.send(app, "subSmsAll", function(pbSuccess){
        if(pbSuccess){
            var successVal = app.lookup("subSmsAll").getMetadata("successCnt");
            var falseVal = app.lookup("subSmsAll").getMetadata("falseCnt");
            var resultVal = app.lookup("subSmsAll").getMetadata("resultVal");
            if (resultVal == '1') {
                // 성공
                if(falseVal == '0') {
                    util.Msg.alert(app, "일괄 문자 발송을 하였습니다.", null, null, "문자 안내");
                } else {
                    util.Msg.alert(app, falseVal + "건을 제외하고 일괄 문자 발송을 하였습니다.", null, null, "문자 안내");
                }
                
                doList("save");
            } else if (resultVal == '0'){
                // 일괄문자발송 데이터 X
                util.Msg.alert(app, "문자발송할 데이터가 없습니다.\n기간을 다시 선택해주세요.", null, null, "문자 안내");
            } else {
                // 실패
                util.Msg.alert(app, "일괄문자 발송을 실패하였습니다.", null, null, "문자 안내");
            }
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e){
    var comPageIndex = e.control;
    
    doList();
}
