/************************************************
 * @파일명 : consttSincry.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 5. 27. 오후 6:22:09
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.8.4. Cha.Yoon.Hee 디자인 수정]
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var cmbChangeExcnYn = false;
//=================================================================================
// [Function]
//================================================================================= 


function doGetConsultant(psStatus){

    //조회 서브미션 호출
    util.Submit.send(app, "subGetConsultant", function(pbSuccess){
        if(pbSuccess) {
            var count = app.lookup("dsComb3").getRowDataRanged().length;
            for(var i=0; i<count; i++){
                var id = util.DataSet.getValue(app, "dsComb3", i, "ID");
                var name = util.DataSet.getValue(app, "dsComb3", i, "NAME");
                var idName = id+"("+name+")";
                console.log(idName);
                util.DataSet.setValue(app, "dsComb3", i, "ID_NAME", idName);
                
            }
            app.lookup("cmbCnsltnt").selectItem(0);
            
            util.Control.redraw(app, "grpSearch1");
            
            if (psStatus) {
                doList1();
            }
        }
    });
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList1(psStatus){

    //조회 서브미션 호출
    util.Submit.send(app, "subList1", function(pbSuccess){
        if(pbSuccess) {
            console.log("ds1::"+util.DataMap.getValue(app, "dmPage", "totalCount"));
            util.Control.setValue(app, "opt1", util.DataSet.getValue(app, "dsList1", 0, "MSG"));
            
            util.Control.redraw(app, "grpData1");
            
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
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList2(psStatus){

    //조회 서브미션 호출
    util.Submit.send(app, "subList2", function(pbSuccess){
        if(pbSuccess) {
            
            util.Control.redraw(app, "grpData2");
            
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

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var dmSearchCnsltnt = app.lookup("dmSearch1");
    var dmSearchDay = app.lookup("dmSearch2");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    var vcDeptComboCnsltnt = app.lookup("cmbOgdpInstNo");
    var vcDeptComboDay = app.lookup("cmb3");
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		    
		    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
		    
		    if (findDeptList.length > 0) {
		        dmSearchCnsltnt.setValue("DEPT_CD", userDeptCd);
		        dmSearchDay.setValue("DEPT_CD", userDeptCd);
		        doGetConsultant(true);
		    } else {
		        cmbChangeExcnYn = true;
		        vcDeptComboCnsltnt.selectItem(0);
		        vcDeptComboDay.selectItem(0);
		    }
		    
		    dmSearchCnsltnt.setValue("yyyyMm", moment().format("YYYYMM"));
		    dmSearchDay.setValue("yyyyMm", moment().format("YYYYMMDD"));
		    
		    util.Control.redraw(app, ["grpSearch1", "grpSearch2"]);
		    
			doList2();
		}
	});
	
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch1(/* cpr.events.CUIEvent */ e){
    
    if(!util.validate(app, "cmbOgdpInstNo")) return false;
    if(!util.validate(app, "dtiInqYmd")) return false;
    if(!util.validate(app, "cmbCnsltnt")) return false;
    
    doList1();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(/* cpr.events.CUIEvent */ e){
    
    if(!util.validate(app, "cmb3")) return false;
    if(!util.validate(app, "dti2")) return false;
    
    doList2();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick1(/* cpr.events.CMouseEvent */ e){
    
    var dmSearchCnsltnt = app.lookup("dmSearch1");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptComboCnsltnt = app.lookup("cmbOgdpInstNo");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    dmSearchCnsltnt.reset();
    
    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
    
    if (findDeptList.length > 0) {
        dmSearchCnsltnt.setValue("DEPT_CD", userDeptCd);
        doGetConsultant(false);
    } else {
        vcDeptComboCnsltnt.selectItem(0);
    }
    
    dmSearchCnsltnt.setValue("yyyyMm", moment().format("YYYYMM"));
    
    util.Control.redraw(app, "grpSearch1");
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick2(/* cpr.events.CMouseEvent */ e){
    
    var dmSearchDay = app.lookup("dmSearch2");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptComboDay = app.lookup("cmb3");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    dmSearchDay.reset();
    
    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
    
    if (findDeptList.length > 0) {
        dmSearchDay.setValue("DEPT_CD", userDeptCd);
    } else {
        vcDeptComboDay.selectItem(0);
    }
    
    dmSearchDay.setValue("yyyyMm", moment().format("YYYYMMDD"));
    
    util.Control.redraw(app, "grpSearch2");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = e.control;
    
    console.log("가능 여부 ::: " + cmbChangeExcnYn);
    
    if (cmbChangeExcnYn) {
        doGetConsultant(true);
    } else {
        doGetConsultant(false);
    }
    
    cmbChangeExcnYn = false;
}

