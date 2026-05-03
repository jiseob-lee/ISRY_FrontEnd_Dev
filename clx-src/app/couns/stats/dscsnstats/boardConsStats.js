/************************************************
 * @파일명 : mobileStats.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 3. 19. 오전 11:06:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 6. 7. Cha.Yoon.Hee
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
    
    doCreateTab();

    var dmSearch = app.lookup("dmSearch");       
//    dmSearch.setValue("STDT", app.lookup("cmnDaterangePickerConDate").startDate);
//    dmSearch.setValue("EDDT", app.lookup("cmnDaterangePickerConDate").endDate);   
    dmSearch.setValue("STATS_YR", app.lookup("cmb1").value); // 통계년도           
    dmSearch.setValue("TYPE", app.lookup("rdbSel").value);  
    
    console.log("TYPE:::::::::::::::" + dmSearch.getValue("TYPE").toString());
    
    //조회 서브미션 호출
    util.Submit.send(app, "subNtabrdDscsnStatsList", function(pbSuccess){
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
    app.lookup("comFormSplit1").clickSplitBtn();
	
	// 화면 구성시 필요한 데이터 조회
//	util.Submit.send(app, "subOnload", function(pbSuccess){
//		if(pbSuccess){
//			
//		}
//	});

    var toDay = new Date();
    var a1 =  app.lookup("cmnDaterangePickerConDate");
    a1.startDate = toDay.getFullYear() + '0101';
    a1.endDate = toDay.getFullYear() + '' + ((toDay.getMonth() + 1)<10?'0'+ (toDay.getMonth() + 1):(toDay.getMonth() + 1))
         + ((toDay.getDate())<10?'0'+ (toDay.getDate()):(toDay.getDate()));
	
    doCreateTab();
    
    
    app.lookup("cmb1").value = moment().format('YYYY');    
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-5, "year").format('YYYY'),moment().add(-5, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-4, "year").format('YYYY'),moment().add(-4, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-3, "year").format('YYYY'),moment().add(-3, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-2, "year").format('YYYY'),moment().add(-2, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-1, "year").format('YYYY'),moment().add(-1, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().format('YYYY'),moment().format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(1, "year").format('YYYY'),moment().add(1, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(2, "year").format('YYYY'),moment().add(2, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(3, "year").format('YYYY'),moment().add(3, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(4, "year").format('YYYY'),moment().add(4, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(5, "year").format('YYYY'),moment().add(5, "year").format('YYYY')));
    app.lookup("dmSearch").setValue("TYPE", "1");
    util.Control.redraw(app, "grpSearch");
    
    doList();
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
    doList();
    	
}

function doCreateTab(){
    var startDate = app.lookup("cmnDaterangePickerConDate").startDate;
    var endDate = app.lookup("cmnDaterangePickerConDate").endDate;
    
    var tabFolder = app.lookup('tab');
    var tabItems = tabFolder.getTabItems();
    for(var i=0; i<tabItems.length ; i++){
        tabFolder.removeTabItem(tabItems[i]);
    }
    
    var aaa = function(i, startm, endm, years){
        var _id =  years + '_' + i;
        var voTabItem = new cpr.controls.TabItem();
        voTabItem.text = years + '년 ' + i + '월';
        var embeddedApp_1 = new cpr.controls.EmbeddedApp("embapp" + _id);
        var first_id = '';
        cpr.core.App.load("app/couns/stats/dscsnstats/monthlyStatsDetail", function(app) {
            if(app){
                embeddedApp_1.app = app;
                voTabItem.content = embeddedApp_1;
                voTabItem.id = 'tabItem' + _id;
                tabFolder.addTabItem(voTabItem);                
//                app.lookup("embapp"+_id).setAppProperty("title", years + '년 ' + i + '월');
            
                i ++;
                if(i<=endm){
                    aaa(i, startm, endm, years);
                }else{
                    tabFolder.setSelectedTabItem(tabFolder.getTabItems()[0]);
                }
            }
        });
    }   
        
    if(startDate.substr(0,4) == endDate.substr(0,4)){
            var startm = startDate.substr(4,2)-0;
            var endm = endDate.substr(4,2)-0;
            var i = startm;      
            aaa(i, startm, endm, startDate.substr(0,4));   
    }else{
        var startm = startDate.substr(4,2)-0;
        var endm = endDate.substr(4,2)-0;
        var i = startm;     
        aaa(i, startm, '12', startDate.substr(0,4));
        i = 1;
        aaa(i, '1', endm, endDate.substr(0,4));               
        
    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    util.DataMap.reset(app,  "dmSearch");
    util.Control.redraw(app, "grpSearch");
    util.DataSet.clear(app,  "dsNtabrdDscsnStatsList");
//    app.lookup("dmSearch").setValue("STDT", moment().format("YYYY0101"));
//    app.lookup("dmSearch").setValue("EDDT", moment().format("YYYYMMDD"));
    app.lookup("dmSearch").setValue("STATS_YR", moment().format("YYYY"));
    app.lookup("dmSearch").setValue("TYPE", "1");
    util.Control.redraw(app, "grpSearch");    
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbSelSelectionChange(e){
    var rdbSel = e.control;
    
//    app.lookup("dmSearch").setValue("STDT", moment().format("YYYY0101"));
//    app.lookup("dmSearch").setValue("EDDT", moment().format("YYYYMMDD"));
    app.lookup("dmSearch").setValue("STATS_YR", app.lookup("cmb1").value); // 통계년도   
    app.lookup("dmSearch").setValue("TYPE", app.lookup("rdbSel").value);
    
    util.Control.redraw(app, "grpSearch");
    
    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = e.control;
    
    doList();
    
}
