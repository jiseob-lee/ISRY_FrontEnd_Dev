/************************************************
 * @파일명 : cnterprgrsprecon.js
 * @프로그램명 :  
 * @작성자 : Kim MyeongHee
 * @작성일자: 2022. 6. 16. 오전 11:04:12
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *- 디자인 : Kim MyeongHee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util  = createCommonUtil();
var oTap1 = ""; // 탭index

var userId     = util.Auth.getUserInfo(app, "USER_ID")    // 로그인 사용자 ID<br>
var userNm     = util.Auth.getUserInfo(app, "USER_NM")    // 사용자명<br> 
var memberType = util.Auth.getUserInfo(app, "MEMBER_TYPE") // 권한 구분<br>
var instNo     = util.Auth.getUserInfo(app, "INST_NO")     // 기관 코드<br>           
var top        = util.Auth.getUserInfo(app, "TOP_MENU_NO") // 사용자 최상위 메뉴 번호<br>
var deptCd     = util.Auth.getUserInfo(app, "DEPT_CD")     // 담당 부서 코드<br>
var deptNm     = util.Auth.getUserInfo(app, "DEPT_NM")     // 담당 부서명<br>
var enfsn      = util.Auth.getUserInfo(app, "ENFSN_NO")    // 종사자 번호<br> 
var unt        = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD") // 단위업무코드<br>
var agency     = util.Auth.getUserInfo(app, "AGENCY_CONTACTS")  //사용자 권한 시스템명<br>
var instType   = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD")  //기관유형

var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    var dmSearch = app.lookup("dmSearch");
    
    if(oTap1 == null || oTap1 == ""){
        oTap1 = "0";
    }
    
    dmSearch.setValue("oTap1", oTap1);                                      // 탭index    
    //dmSearch.setValue("UNT_SYS_SE_CD", dmSearch.getValue("UNT_SYS_SE_CD")); // 단위시스템
    dmSearch.setValue("CTPV_CD", dmSearch.getValue("CTPV_CD"));             // 시도
    
    if(oTap1 == "0"){
        //조회 서브미션 호출 시도센터_센터현황
        util.Submit.send(app, "subCtpvCnterPreconList", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp1"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        });    
        
    }else if(oTap1 == "1"){
        //조회 서브미션 호출 시도센터_운영정보
        util.Submit.send(app, "subCtpvOperInfoList", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp6"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        });  
          
    }else if(oTap1 == "2"){
        //조회 서브미션 호출 시도센터_시설정보
        util.Submit.send(app, "subCtpvFcltyInfoList", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp8"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        });           
        
    }else if(oTap1 == "3"){
        //조회 서브미션 호출 시도센터_설치및위탁정보
        util.Submit.send(app, "subCtpvInstlCnsgnInfoList", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp9"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }); 
        
    }else if(oTap1 == "4"){
        //조회 서브미션 호출 시도센터_추가기본정보
        util.Submit.send(app, "subCtpvAddingBassInfoList", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp11"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }); 
        
    }else if(oTap1 == "5"){
        //조회 서브미션 호출 시도센터_청소년전화1388
        util.Submit.send(app, "subCtpvYngbsDscsnTlphon1388List", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp12"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }); 
        
    }
    
}


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	// 화면 구성시 필요한 데이터 조회
    var dsRegion = app.lookup("dsRegion");
    var dsRegion2 = app.lookup("dsRegion2");
    app.lookup("dmSearch").setValue("UNT_SYS_SE_CD", untTaskwk);
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            util.Submit.send(app, "subRegion", function(pbSuccess) {
                if (pbSuccess) {
                    //util.Msg.notify(app, "INF-M001");
                    var cmb1 = app.lookup("cmb1");
                    cmb1.value = untTaskwk;
                    var cmb2 = app.lookup("cmb2");
                    cmb2.value = "";      
                    setTabs(app.lookup('cmb1').value);
                    /*
                    if (instType == '5' || instType == '8'){ // 22.09.20 최두일 - 기관유형에 따른 권한
                    	util.Control.setReadOnly(app, true , 'cmb1');
                    }else {
                        util.Control.setReadOnly(app, false , 'cmb1');
                    }
                    */
                    util.Control.setReadOnly(app, true , 'cmb1');
                }
            });
        }
    });
    /*
    console.log("userId :" + userId);
    console.log("userNm :" + userNm);
    console.log("memberType :" + memberType);
    console.log("instNo :" + instNo);
    console.log("top :" + top);
    console.log("deptCd :" + deptCd);
    console.log("deptNm :" + deptNm);
    console.log("enfsn :" + enfsn);
    console.log("unt :" + unt);
    console.log("agency :" + agency);
    console.log("instType :" + instType);
    */
    doList();
}

/*
 * dataSet에 setFilter
 */
function filterSet(dataSet, strColumn, strFilter){
    dataSet.setFilter(strColumn + " == '" + strFilter + "'");
}


///*
// * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
// * 조회버튼 클릭시 이벤트
// */
//function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
//	
//	// 그리드 데이터 변경사항 체크
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}
//	
//	// 조회조건 유효성 체크
//	if(!util.validate(app, "grpSearch")) return false;
//	
//	doList();
//}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    var a = app.lookup('tab1').getTabItems();
    app.lookup('tab1').setSelectedTabItem(a[0]);
    var cmb1 = app.lookup("cmb1");
    cmb1.value = "";
    
//    app.lookup('cmb1').value = app.lookup('cmb1').getItem(0).value;

    if (instType == '5' || instType == '8'){ // 22.09.20 최두일 - 기관유형에 따른 권한
        cmb1.value = unt;
    } else {
            //app.lookup('cmb1').value = app.lookup('cmb1').getItem(0).value;
        app.lookup('cmb1').value = untTaskwk;
    }
    app.lookup('cmb2').value = '';
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = e.control;
    var val = cmb1.value;
        
    setTabs(val);
    
    // 시도센터_센터현황 조회
    doList("search");
}

function setTabs(val){
    
    var a = app.lookup('tab1').getTabItems();
    app.lookup('tab1').setSelectedTabItem(a[0]);
    for(var i=1;i<a.length;i++){
        a[i].visible = true;
    }
    
    if(val == 'U02'){ // 청소년상담복지센터(U02)
//        app.lookup('tab1').getTabItemByID(9).visible = false;
//        app.lookup('tab1').getTabItemByID(10).visible = false;
        
    }else if(val == 'U03'){ // 학교밖청소년지원센터(U03)
//        app.lookup('tab1').getTabItemByID(4).visible = false;
//        app.lookup('tab1').getTabItemByID(5).visible = false;
//        app.lookup('tab1').getTabItemByID(6).visible = false;
//        app.lookup('tab1').getTabItemByID(9).visible = false;
//        app.lookup('tab1').getTabItemByID(11).visible = false;
        app.lookup('tab1').getTabItemByID(6).visible = false;
        
    }else if(val == 'U04'){ // 청소년쉼터(U04)
//        app.lookup('tab1').getTabItemByID(3).visible = false;
//        app.lookup('tab1').getTabItemByID(4).visible = false;
//        app.lookup('tab1').getTabItemByID(5).visible = false;
//        app.lookup('tab1').getTabItemByID(6).visible = false;
//        app.lookup('tab1').getTabItemByID(7).visible = false;
//        app.lookup('tab1').getTabItemByID(10).visible = false;
//        app.lookup('tab1').getTabItemByID(11).visible = false;
        app.lookup('tab1').getTabItemByID(6).visible = false;
        
    }else if(val == 'U05'){ // 청소년자립지원관(U05)
//        app.lookup('tab1').getTabItemByID(3).visible = false;
//        app.lookup('tab1').getTabItemByID(4).visible = false;
//        app.lookup('tab1').getTabItemByID(5).visible = false;
//        app.lookup('tab1').getTabItemByID(6).visible = false;
//        app.lookup('tab1').getTabItemByID(7).visible = false;
//        app.lookup('tab1').getTabItemByID(9).visible = false;
//        app.lookup('tab1').getTabItemByID(10).visible = false;
//        app.lookup('tab1').getTabItemByID(11).visible = false;
        app.lookup('tab1').getTabItemByID(6).visible = false;
        
    }else if(val == 'U06'){ // 청소년회복지원시설(U06)
//        app.lookup('tab1').getTabItemByID(3).visible = false;
//        app.lookup('tab1').getTabItemByID(4).visible = false;
//        app.lookup('tab1').getTabItemByID(5).visible = false;
//        app.lookup('tab1').getTabItemByID(6).visible = false;
//        app.lookup('tab1').getTabItemByID(7).visible = false;
//        app.lookup('tab1').getTabItemByID(9).visible = false;
//        app.lookup('tab1').getTabItemByID(10).visible = false;
//        app.lookup('tab1').getTabItemByID(11).visible = false;
        app.lookup('tab1').getTabItemByID(6).visible = false;
        
    }
//////////////////////////////////////////////////////////////////////    
    var grp1c = app.lookup('grp1').getChildren();  
    console.log("grp1c.length :::::::::::::" + grp1c.length);  
    for(var i=0;i<grp1c.length;i++){
        grp1c[i].visible = false;
    }
    app.lookup('grp1' + val).visible = true;
    util.Control.redraw(app, "grp1"); // 화면 redraw
////////////////////////////////////////////////////////////////////    
    var grp6c = app.lookup('grp6').getChildren(); 
    console.log("grp6c.length :::::::::::::" + grp6c.length);     
    for(var i=0;i<grp6c.length;i++){
        grp6c[i].visible = false;
    }
    app.lookup('grp6' + val).visible = true;
    util.Control.redraw(app, "grp6"); // 화면 redraw
//////////////////////////////////////////////////////////////////////
    var grp8c = app.lookup('grp8').getChildren(); 
    console.log("grp8c.length :::::::::::::" + grp8c.length);     
    for(var i=0;i<grp8c.length;i++){
        grp8c[i].visible = false;
    }
    app.lookup('grp8' + val).visible = true;
    util.Control.redraw(app, "grp8"); // 화면 redraw
////////////////////////////////////////////////////////////////////////
    var grp9c = app.lookup('grp9').getChildren(); 
    console.log("grp9c.length :::::::::::::" + grp9c.length);     
    for(var i=0;i<grp9c.length;i++){
        grp9c[i].visible = false;
    }
    app.lookup('grp9' + val).visible = true;
    util.Control.redraw(app, "grp9"); // 화면 redraw
//////////////////////////////////////////////////////////////////////
    var grp11c = app.lookup('grp11').getChildren(); 
    console.log("grp11c.length :::::::::::::" + grp11c.length);     
    for(var i=0;i<grp11c.length;i++){
        grp11c[i].visible = false;
    }
    app.lookup('grp11' + val).visible = true;
    util.Control.redraw(app, "grp11"); // 화면 redraw
////////////////////////////////////////////////////////////////////////
//    var grp12c = app.lookup('grp12').getChildren(); 
//    console.log("grp12c.length :::::::::::::" + grp12c.length);     
//    for(var i=0;i<grp12c.length;i++){
//        grp12c[i].visible = false;
//    }
//    app.lookup('grp12' + val).visible = true;
//    util.Control.redraw(app, "grp12"); // 화면 redraw
//////////////////////////////////////////////////////////////////////

    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 시도 선택 시 이벤트
 */
function onCmb2SelectionChange(e){
    var cmb2 = e.control; 
    var dsRegion2 = app.lookup("dsRegion2");
    filterSet(dsRegion2, "CTPV_SE_CD", cmb2.value);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 시군구 선택 시 이벤트
 */
function onCmb3SelectionChange(e){
    var cmb3 = e.control;
    
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    var comBtnSearch1 = e.control;

    // 시도센터_센터현황 조회
    doList("search");
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 * Tab 변경시 이벤트
 */
function onTab1SelectionChange(e){
    var tab1 = e.control;
    
    oTap1 = app.lookup("tab1").getSelectedTabItem().itemIndex;
    
    var dmSearch = app.lookup("dmSearch");
    console.log("Tab 변경시 이벤트 111 :::::::::::::::" + dmSearch.getValue("UNT_SYS_SE_CD"));
    console.log("Tab 변경시 이벤트 222 :::::::::::::::" + app.lookup("cmb1").value);
    
    if(oTap1 == null || oTap1 == ""){
        oTap1 = "0";
    }
    
    dmSearch.setValue("oTap1", oTap1);                                      // 탭index    
    //dmSearch.setValue("UNT_SYS_SE_CD", dmSearch.getValue("UNT_SYS_SE_CD")); // 단위시스템
    dmSearch.setValue("CTPV_CD", dmSearch.getValue("CTPV_CD"));             // 시도
    
    if(oTap1 == "0"){
        //조회 서브미션 호출 시도센터_센터현황
        util.Submit.send(app, "subCtpvCnterPreconList", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp1"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        });    
        
    }else if(oTap1 == "1"){
        //조회 서브미션 호출 시도센터_운영정보
        util.Submit.send(app, "subCtpvOperInfoList", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp6"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        });  
          
    }else if(oTap1 == "2"){
        //조회 서브미션 호출 시도센터_시설정보
        util.Submit.send(app, "subCtpvFcltyInfoList", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp8"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        });           
        
    }else if(oTap1 == "3"){
        //조회 서브미션 호출 시도센터_설치및위탁정보
        util.Submit.send(app, "subCtpvInstlCnsgnInfoList", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp9"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }); 
        
    }else if(oTap1 == "4"){
        //조회 서브미션 호출 시도센터_추가기본정보
        util.Submit.send(app, "subCtpvAddingBassInfoList", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp11"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }); 
        
    }else if(oTap1 == "5"){
        //조회 서브미션 호출 시도센터_청소년전화1388
        util.Submit.send(app, "subCtpvYngbsDscsnTlphon1388List", function(pbSuccess){
            if(pbSuccess) {
                util.Control.redraw(app, "grp12"); // 화면 redraw      
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }); 
        
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange3(){
//    var cmb1 = e.control;
    var val = app.lookup('cmb1').value;
    var grp_id = app.lookup('tab1').getSelectedTabItem().content.id;
    var grp1c = app.lookup(grp_id).getChildren();
    for(var i=0;i<grp1c.length;i++){
        grp1c[i].visible = false;
    }
    app.lookup(grp_id + val).visible = true;
    util.Control.redraw(app, grp_id); 

}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}
