/************************************************
 * @파일명 : consttSrvyExmnInptCd.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 9. 오후 2:00:37
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * -[2022. 6. 10,Kim MyeongHee] 디자인 수정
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
		    app.lookup("grpData").redraw();
		    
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
    util.Submit.send(app, "subCommCode", function(pbCommSuccess) {
        
        if(pbCommSuccess) {
            util.Submit.send(app, "subOnload", function(pbSuccess){
                
                if(pbSuccess){
                    
                    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
                    
                    if (findDeptList.length > 0) {
                        dmSearch.setValue("DEPT_CD", userDeptCd);
                    } else {
                        vcDeptCombo.selectItem(0);
                    }
                    
                    dmSearch.setValue("startDate", moment().format("YYYY0101"));
                    dmSearch.setValue("endDate", moment().format("YYYYMMDD"));
                    
                    util.Control.redraw(app, "grpSearch");
                    
                    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
                    
                }
            });
        }
    });
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
    var value = app.lookup("ipbCnsltntSrch").value;
    var chkValue = app.lookup("cbgCnsltntSrch").value;
    console.log("입력값::"+value+"//체크박스::"+chkValue);
    if(chkValue != null){
        if(value.length == 0 && chkValue.length > 0){
            console.log("검색어입력");
            util.Msg.alert(app, "검색어를 확인하세요.");
            return false;
        }
    } else {
        console.log("????");
        if(value.length > 0 && (chkValue == null || chkValue.trim() == "") ){
            console.log("검색어선택");
            util.Msg.alert(app, "검색어를 확인하세요.");
            return false;
        }
    }
    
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
    
    dmSearch.setValue("startDate", moment().format("YYYY0101"));
    dmSearch.setValue("endDate", moment().format("YYYYMMDD"));
		
    util.Control.redraw(app, "grpSearch");
}

