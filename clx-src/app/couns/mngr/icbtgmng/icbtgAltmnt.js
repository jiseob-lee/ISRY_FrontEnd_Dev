/************************************************
 * @파일명 : icbtgAltmnt.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 4. 20. 오전 10:16:26
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 6. 15. Cha.Yoon.Hee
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
			util.Control.redraw(app, "counsworkscheduler1");
		}
	});
}

function setDefaultDeptCd(){
    
    var voDtMap = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmbInst");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
    
    if (findDeptList.length > 0) {
        voDtMap.setValue("DEPT_CD", userDeptCd);
    } else {
        vcDeptCombo.selectItem(0);
    }

    util.Control.redraw(app, "grpSearch");
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

	var voDtMap = app.lookup("dmSearch");
	var vcUdcScheduler = app.lookup("counsworkscheduler1");
	
    // 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		    // 상담관리자 권한이면 검색할 부서코드 기본값 설정
            setDefaultDeptCd();
            voDtMap.setValue("CRTR_YM", moment().format("YYYYMM"));
            vcUdcScheduler.colYearMonth = voDtMap.getValue("CRTR_YM");
    
//			doList();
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
	
	var voDtMap = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmbInst");
    var vcUdcScheduler = app.lookup("counsworkscheduler1");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    voDtMap.reset();
    
    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
    
    if (findDeptList.length > 0) {
        voDtMap.setValue("DEPT_CD", userDeptCd);
    } else {
        vcDeptCombo.selectItem(0);
    }
    
    voDtMap.setValue("CRTR_YM", moment().format("YYYYMM"));
    vcUdcScheduler.colYearMonth = voDtMap.getValue("CRTR_YM");

    util.Control.redraw(app, "grpSearch");
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDtiYmdValueChange(e){
	var dtiYmd = e.control;
	var dateVal = dtiYmd.value; 
	dateVal = dateVal.substring(0, 6);
	app.lookup('dmSearch').setValue("CRTR_YM", dateVal);
	app.lookup("counsworkscheduler1").colYearMonth = dateVal;
}

/*
 * "인큐베이팅 등록" 버튼(btnInsert)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsertClick(e){
    var btnInsert = e.control;
    
    var searchDeptCd = app.lookup('dmSearch').getValue('DEPT_CD');
    
    var param = {
        type : "CREATE",
        deptCd: searchDeptCd,
    };
    
    console.log(param);
    
    util.Dialog.open(app, "app/couns/mngr/icbtgmng/icbtgInsert", "인큐베이팅 등록", 450, 195, function(/* cpr.events.CUIEvent */ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        var eventType = returnValue.type;
        
        console.log(eventType);
        
        if(eventType == 'insertSuccess') {
            doList();
        } else {
            
        }
        
    }, param);
}

/*
 * 사용자 정의 컨트롤에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭 이벤트(상담사, 상담시간 , 이벤트 데이터 : e.userData)
 */
function onCounsworkscheduler1ItemClick(e){
    var counsworkscheduler1 = e.control;
    
    var param = {
        type : "READ",
        userData : e.userData,
    };
    
    console.log(param);
    
    util.Dialog.open(app, "app/couns/mngr/icbtgmng/icbtgInsert", "인큐베이팅 상세", 450, 195, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        var eventType = returnValue.type;
        
        console.log(eventType);
        
        if(eventType == "deleteSuccess") {
            doList();
        } else if(eventType == 'updateSuccess') {
            doList();
        } else {
            
        }
        
    }, param);
}
