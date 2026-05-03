/************************************************
 * @파일명 : cnnctChatConsttChc.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 21. 오후 2:16:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * -[2022. 6. 9,Kim MyeongHee]디자인 수정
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
			} else if (psStatus == "restore") {
			
			} else {    
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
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
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmbOgdpInstNo");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		    
		    var findDeptList = dsCyberDeptList.findAllRow('DEPT_CD ==' + userDeptCd);
		    
	        if (findDeptList.length > 0) {
	            dmSearch.setValue("DEPT_CD", userDeptCd);
	        } else {
	            vcDeptCombo.selectItem(0);
	        }
		    
			util.Control.redraw(app, 'grpSearch');
			
			util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
		}
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	var dmSearch = app.lookup("dmSearch");
	var vsCyberDeptList = app.lookup("dsSearchCombo");
	var vcDeptCombo = app.lookup("cmbOgdpInstNo");
	var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
	
	var findDeptList = vsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
	
	dmSearch.reset();
	
	if (findDeptList.length > 0) {
	    dmSearch.setValue("DEPT_CD", userDeptCd);
	} else {
	    vcDeptCombo.selectItem(0);
	}
	
	util.Control.redraw(app, "grpSearch");
	
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
	var btnSave = e.control;
	
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
	
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    doList("restore");

}
